import "server-only";
import { cached } from "@/lib/cache";
import { fetchPage } from "@/lib/string";
import { floorFromUnit, type Listing, type SearchListing } from "@/lib/streeteasy";

// Zillow via String: the search page embeds structured results in __NEXT_DATA__ (listResults).
export const ZILLOW_SLUGS: Record<string, string> = {
  "east-village": "east-village-new-york-ny",
  les: "lower-east-side-new-york-ny",
  williamsburg: "williamsburg-brooklyn-new-york-ny",
  astoria: "astoria-new-york-ny",
};

type ZResult = {
  detailUrl: string;
  address?: string;
  addressStreet?: string;
  addressZipcode?: string;
  unformattedPrice?: number;
  price?: string;
  beds?: number;
  baths?: number;
  isBuilding?: boolean;
  buildingName?: string;
  units?: { price: string; beds: string }[];
  latLong?: { latitude: number; longitude: number };
  imgSrc?: string;
  carouselPhotosComposable?: { baseUrl?: string; photoData?: { photoKey: string }[] };
};

const money = (s?: string) => {
  const m = s?.replace(/,/g, "").match(/\d+/);
  return m ? Number(m[0]) : null;
};

/** "96 E 7th St APT 4" -> { street: "96 E 7th St", unit: "4" } */
export function splitZillow(addr: string): { street: string; unit: string | null } {
  const m = addr.match(/^(.*?)\s+(?:APT|UNIT|#|STE|FL|PH)\s*([\w-]+)\s*$/i);
  if (m) return { street: m[1].trim(), unit: m[2].toUpperCase() };
  const h = addr.match(/^(.*?)\s*#\s*([\w-]+)$/);
  return h ? { street: h[1].trim(), unit: /^[0-9a-f]{6,}$/i.test(h[2]) ? null : h[2].toUpperCase() } : { street: addr.trim(), unit: null };
}

function photos(r: ZResult): string[] {
  const c = r.carouselPhotosComposable;
  if (c?.baseUrl && c.photoData?.length) return c.photoData.slice(0, 12).map((p) => c.baseUrl!.replace("{photoKey}", p.photoKey));
  return r.imgSrc ? [r.imgSrc] : [];
}

export function parseZillowSearch(html: string): SearchListing[] {
  const nd = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!nd) return [];
  let results: ZResult[] = [];
  (function walk(o: unknown) {
    if (results.length) return;
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === "object") {
      const lr = (o as { listResults?: ZResult[] }).listResults;
      if (Array.isArray(lr)) results = lr;
      else Object.values(o).forEach(walk);
    }
  })(JSON.parse(nd[1]));
  const out: SearchListing[] = [];
  for (const r of results) {
    if (!r.latLong?.latitude || !r.detailUrl) continue;
    const url = r.detailUrl.startsWith("http") ? r.detailUrl : `https://www.zillow.com${r.detailUrl}`;
    const building = !!r.isBuilding;
    const { street, unit } = splitZillow(building ? (r.address ?? "").split(",")[0] : (r.addressStreet ?? r.address ?? "").split(",")[0]);
    const unitPrices = (r.units ?? []).map((u) => money(u.price)).filter((x): x is number => !!x);
    const price = building ? (unitPrices.length ? Math.min(...unitPrices) : null) : (r.unformattedPrice ?? money(r.price));
    out.push({
      url,
      name: building ? `${r.buildingName ?? street}` : unit ? `${street} #${unit}` : street,
      street,
      unit: building ? null : unit,
      zip: r.addressZipcode ?? null,
      neighborhood: null,
      lat: r.latLong.latitude,
      lng: r.latLong.longitude,
      beds: building ? (r.units?.length ? Math.min(...r.units.map((u) => Number(u.beds) || 0)) : null) : (r.beds ?? null),
      baths: r.baths ?? null,
      price,
      images: photos(r),
      sources: [{ name: "Zillow", url }],
      kind: building ? "building" : "unit",
    });
  }
  return out;
}

export function searchZillow(slug: string) {
  const z = ZILLOW_SLUGS[slug];
  if (!z) return Promise.resolve([] as SearchListing[]);
  return cached("zsearch", slug, 12 * 3600_000, async () => parseZillowSearch(await fetchPage(`https://www.zillow.com/${z}/rentals/`, 90_000)));
}

/** Pull the listing description out of Zillow's embedded (double-escaped) JSON. */
function zDescription(html: string): string {
  const m = html.match(/\\"description\\":\\"((?:[^"\\]|\\\\.|\\[^"])*?)\\"/) ?? html.match(/"description":"((?:[^"\\]|\\.)*?)"/);
  if (!m) return "";
  let s = m[1];
  for (let i = 0; i < 2; i++) {
    try {
      s = JSON.parse(`"${s}"`);
    } catch {
      break;
    }
  }
  return s.replace(/\\n/g, "\n");
}

export function getZillowListing(url: string, hint?: Partial<SearchListing>): Promise<Listing> {
  return cached("listings", url, 24 * 3600_000, async () => {
    const html = await fetchPage(url, 90_000);
    const title = html.match(/<title>([^<|]*)/)?.[1]?.trim() ?? "";
    const addr = hint?.street ? `${hint.street}${hint.unit ? ` APT ${hint.unit}` : ""}` : title.split(",")[0];
    const { street, unit } = splitZillow(addr);
    const zip = hint?.zip ?? title.match(/NY (\d{5})/)?.[1] ?? null;
    const price = hint?.price ?? money(html.match(/"price\\?":\\?"?\$?([\d,]+)/)?.[1]);
    const imgs = [...new Set([...html.matchAll(/https:\/\/photos\.zillowstatic\.com\/fp\/[a-f0-9]+-cc_ft_960\.(?:jpg|webp)/g)].map((m) => m[0]))];
    return {
      url,
      name: hint?.name ?? (unit ? `${street} #${unit}` : street),
      street,
      unit,
      floor: floorFromUnit(unit),
      zip,
      price: price ?? null,
      description: zDescription(html),
      images: (imgs.length ? imgs : (hint?.images ?? [])).slice(0, 12),
      amenities: [],
      availableFrom: null,
    };
  });
}
