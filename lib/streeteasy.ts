import "server-only";
import { cached } from "@/lib/cache";
import { fetchPage } from "@/lib/string";

export type SearchListing = {
  url: string;
  name: string; // "322 East 11th Street #4"
  street: string;
  unit: string | null;
  zip: string | null;
  neighborhood: string | null;
  lat: number;
  lng: number;
  beds: number | null;
  baths: number | null;
  price: number | null;
  images: string[];
  sources: Source[];
  /** "unit" for a specific apartment, "building" for a building-level result ("from $X") */
  kind: "unit" | "building";
};

export type Source = { name: "StreetEasy" | "Zillow" | "Craigslist"; url: string };

export type Listing = {
  url: string;
  name: string;
  street: string; // without unit
  unit: string | null;
  floor: number | null;
  zip: string | null;
  price: number | null;
  description: string;
  images: string[];
  amenities: string[];
  availableFrom: string | null;
};

function ldBlocks(html: string): unknown[] {
  const out: unknown[] = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      out.push(JSON.parse(m[1]));
    } catch {
      /* skip */
    }
  }
  return out;
}
function walk(o: unknown, fn: (x: Record<string, unknown>) => void) {
  if (Array.isArray(o)) o.forEach((x) => walk(x, fn));
  else if (o && typeof o === "object") {
    fn(o as Record<string, unknown>);
    Object.values(o).forEach((x) => walk(x, fn));
  }
}
const imgs = (v: unknown): string[] =>
  (Array.isArray(v) ? v : v ? [v] : [])
    .map((i) => (typeof i === "string" ? i : ((i as { url?: string }).url ?? "")))
    .filter(Boolean)
    .map((u) => u.replace(/se_medium_500_250/, "se_large_800_400"));

export function splitUnit(name: string): { street: string; unit: string | null } {
  const m = name.match(/^(.*?)\s*#\s*([\w-]+)\s*$/);
  return m ? { street: m[1].trim(), unit: m[2].toUpperCase().replace(/^APT-?/, "") } : { street: name.trim(), unit: null };
}
export function floorFromUnit(unit: string | null): number | null {
  if (!unit) return null;
  if (/^(PH|PENTHOUSE)/i.test(unit)) return null;
  if (/^(G|GF|GARDEN|B|BSMT|L|LOBBY)/i.test(unit)) return 1;
  const m = unit.match(/^(\d+)/);
  if (!m) return null;
  const n = m[1];
  // "4", "4B" -> 4 ; "402", "1020" -> 4, 10 ; "19B" -> 19
  if (n.length >= 3 && !/[A-Z]$/i.test(unit)) return Number(n.slice(0, n.length - 2));
  return Number(n);
}

export function parseSearch(html: string): SearchListing[] {
  const seen = new Map<string, SearchListing>();
  for (const block of ldBlocks(html))
    walk(block, (o) => {
      const addr = o.address as Record<string, unknown> | undefined;
      const url = o.url as string | undefined;
      const geo = o.geo as { latitude?: number; longitude?: number } | undefined;
      if (!url || !addr?.streetAddress || !geo?.latitude || seen.has(url)) return;
      const name = String(o.name ?? addr.streetAddress);
      const { street, unit } = splitUnit(name);
      seen.set(url, {
        url,
        name,
        street,
        unit,
        zip: (addr.postalCode as string) ?? null,
        neighborhood: (addr.addressLocality as string) ?? null,
        lat: Number(geo.latitude),
        lng: Number(geo.longitude),
        beds: o.numberOfBedrooms != null ? Number(o.numberOfBedrooms) : null,
        baths: o.numberOfBathroomsTotal != null ? Number(o.numberOfBathroomsTotal) : null,
        price: null,
        images: imgs(o.image),
        sources: [{ name: "StreetEasy", url }],
        kind: "unit",
      });
    });
  // price: first "$x,xxx" after each card's link
  for (const l of seen.values()) {
    const i = html.indexOf(`href="${l.url}" target`);
    if (i < 0) continue;
    const m = html.slice(i, i + 8000).replace(/<svg[\s\S]*?<\/svg>/g, "").match(/\$([\d,]{3,})/);
    if (m) l.price = Number(m[1].replace(/,/g, ""));
  }
  return [...seen.values()];
}

export function parseListing(html: string, url: string): Listing | null {
  let about: Record<string, unknown> | null = null;
  let apt: Record<string, unknown> | null = null;
  for (const block of ldBlocks(html))
    walk(block, (o) => {
      if (o["@type"] === "RealEstateListing" && !about) about = o;
      if (o["@type"] === "Apartment" && (o.address as Record<string, unknown>)?.streetAddress && !apt) apt = o;
    });
  const a = about as Record<string, unknown> | null;
  const p = apt as Record<string, unknown> | null;
  if (!a && !p) return null;
  const addr = (p?.address ?? {}) as Record<string, unknown>;
  const name = String(a?.name ?? addr.streetAddress ?? "");
  const { street, unit } = splitUnit(name);
  const offers = (a?.offers ?? {}) as Record<string, unknown>;
  const amen = ((p?.amenityFeature as { name: string; value: boolean }[]) ?? []).filter((x) => x.value).map((x) => x.name);
  // full description: JSON-LD truncates nothing, but fall back to og:description
  let description = String(a?.description ?? "");
  if (!description) description = html.match(/<meta property="og:description" content="([^"]*)"/)?.[1] ?? "";
  const gallery = [...html.matchAll(/https:\/\/photos\.zillowstatic\.com\/fp\/[a-f0-9]+-se_(?:large_800_400|extra_large_1500_800)\.webp/g)].map((m) => m[0]);
  return {
    url,
    name,
    street,
    unit,
    floor: floorFromUnit(unit),
    zip: (addr.postalCode as string) ?? null,
    price: offers.price != null ? Number(offers.price) : null,
    description: description.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"'),
    images: [...new Set([...imgs(a?.image), ...gallery])].slice(0, 12),
    amenities: amen,
    availableFrom: (offers.validFrom as string) ?? null,
  };
}

export const NEIGHBORHOODS: Record<string, { label: string; slug: string; center: [number, number] }> = {
  "east-village": { label: "East Village", slug: "east-village", center: [-73.9836, 40.7265] },
  "les": { label: "Lower East Side", slug: "les", center: [-73.9862, 40.7153] },
  "williamsburg": { label: "Williamsburg", slug: "williamsburg", center: [-73.9571, 40.7144] },
  "astoria": { label: "Astoria", slug: "astoria", center: [-73.9235, 40.7644] },
};

/** StreetEasy pages 1..pages for a neighborhood, merged. */
export async function searchStreetEasy(slug: string, pages = 3) {
  const all: SearchListing[] = [];
  for (let p = 1; p <= pages; p++) {
    const got = await searchArea(slug, p).catch(() => [] as SearchListing[]);
    for (const l of got) if (!all.some((x) => x.url === l.url)) all.push(l);
    if (got.length < 5) break;
  }
  return all;
}

export function searchArea(slug: string, page = 1) {
  return cached("search", `${slug}-p${page}`, 12 * 3600_000, async () => {
    const html = await fetchPage(`https://streeteasy.com/for-rent/${slug}${page > 1 ? `?page=${page}` : ""}`, 90_000);
    return parseSearch(html);
  });
}

export function getListing(url: string) {
  return cached("listings", url, 24 * 3600_000, async () => {
    const html = await fetchPage(url);
    const l = parseListing(html, url);
    if (!l) throw new Error("Could not read that listing page.");
    return l;
  });
}
