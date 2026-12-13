import "server-only";
import { cached, cacheGet, cacheSet } from "@/lib/cache";
import { buildingScore, checkClaims } from "@/lib/claims";
import { floorCounts, getBuilding } from "@/lib/opendata/building";
import { geocode, reverse } from "@/lib/opendata/geo";
import { getListing, NEIGHBORHOODS, searchStreetEasy, type Listing, type SearchListing } from "@/lib/streeteasy";
import { getZillowListing, searchZillow } from "@/lib/zillow";

export const isZillow = (url: string) => /^https:\/\/www\.zillow\.com\//.test(url);
export const isSupportedUrl = (url: string) => /^https:\/\/streeteasy\.com\/(building|rental)\//.test(url) || isZillow(url);

/** Listing page for any supported source. */
export function listingFor(url: string, hint?: Partial<SearchListing>): Promise<Listing> {
  return isZillow(url) ? getZillowListing(url, hint) : getListing(url);
}

// "96 E 7th St" and "96 East 7th Street" -> "96 east 7 street"
const normStreet = (s: string) =>
  s
    .toLowerCase()
    .replace(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/g, (w) => String(["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"].indexOf(w) + 1))
    .replace(/\bsaint\b/g, "st")
    .replace(/\b(\d+)(st|nd|rd|th)\b/g, "$1")
    .replace(/\be\b\.?/g, "east")
    .replace(/\bw\b\.?/g, "west")
    .replace(/\bst\b\.?/g, "street")
    .replace(/\bave?\b\.?/g, "avenue")
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
const keyOf = (l: SearchListing) => `${normStreet(l.street)}#${(l.unit ?? "").toLowerCase().replace(/^apt/, "")}`;

/** StreetEasy + Zillow, merged: a listing on both sites keeps every source tag. */
async function areaListings(slug: string) {
  const [se, z] = await Promise.all([searchStreetEasy(slug), searchZillow(slug).catch(() => [] as SearchListing[])]);
  const byKey = new Map<string, SearchListing>();
  const seenUrls = new Set<string>();
  for (const l of [...se, ...z]) {
    if (seenUrls.has(l.url)) continue;
    seenUrls.add(l.url);
    const k = keyOf(l);
    const hit = byKey.get(k);
    if (hit && l.kind === "unit") hit.sources = [...hit.sources, ...l.sources.filter((s) => !hit.sources.some((x) => x.name === s.name))];
    else if (!hit) byKey.set(k, { ...l, sources: [...l.sources] });
  }
  return [...byKey.values()];
}

const boroughFor = (zip: string | null) =>
  !zip ? "New York" : /^112/.test(zip) ? "Brooklyn" : /^11[0-6]/.test(zip) ? "Queens" : /^104/.test(zip) ? "Bronx" : /^103/.test(zip) ? "Staten Island" : "Manhattan";

// "East 2nd Street" -> "East 2 Street": GeoSearch mismatches ordinals ("2nd" -> "2 Avenue").
const plainStreet = (s: string) => s.replace(/\b(\d+)(st|nd|rd|th)\b/gi, "$1");

export async function placeFor(street: string, zip: string | null, near?: { lat: number; lng: number }) {
  return cached("places", `${street}-${zip}`, 30 * 24 * 3600_000, async () => {
    const q = plainStreet(street);
    const p = await geocode(`${q}, ${boroughFor(zip)}${zip ? " " + zip : ""}`);
    const house = q.match(/^[\d-]+/)?.[0];
    if (p && (!house || p.label.startsWith(house + " "))) return p;
    // new buildings and Queens hyphen addresses: fall back to the listing's map point
    const r = near ? await reverse(near.lat, near.lng) : null;
    if (r) return r;
    throw new Error(`Couldn't match ${street} to a building in city records.`);
  });
}

export async function buildReport(url: string, hint?: Partial<SearchListing>) {
  const listing = await listingFor(url, hint ?? (await hintFor(url)) ?? undefined);
  const h = hint ?? (await hintFor(url));
  const place = await placeFor(listing.street, listing.zip, h?.lat != null && h?.lng != null ? { lat: h.lat, lng: h.lng } : undefined);
  const building = await getBuilding(place.bbl, place.bin);
  return {
    listing,
    place,
    building: { ...building, records: building.records.slice(0, 400) },
    floors: floorCounts(building),
    score: buildingScore(building),
    claims: checkClaims(listing.description, building),
  };
}
export type Report = Awaited<ReturnType<typeof buildReport>>;

async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}

export type ScoredListing = SearchListing & {
  score: number | null;
  grade: string | null;
  openViolations: number | null;
  flags: number | null;
  floor: number | null;
};

export async function scoredArea(slug: string, refresh = false): Promise<{ area: (typeof NEIGHBORHOODS)[string]; listings: ScoredListing[] }> {
  const area = NEIGHBORHOODS[slug];
  if (!area) throw new Error("Unknown neighborhood");
  // A neighborhood takes 20-60 s to scrape and score, longer than a live function may run, so
  // pages always serve the saved copy, however old. Refresh copies with scripts/refresh-areas.sh.
  const saved = await cacheGet<{ area: (typeof NEIGHBORHOODS)[string]; listings: ScoredListing[] }>("areas", slug);
  if (saved && !refresh) return saved;
  const build = async () => {
    const listings = await areaListings(slug);
    const scored = await pool(listings, 4, async (l0) => {
      let l = l0;
      try {
        // the listing page has the price and description; fetching it here also warms the report
        const full = await listingFor(l.url.split("?")[0], l).catch(() => null);
        if (full?.price) l = { ...l, price: full.price };
        const p = await placeFor(l.street, l.zip, { lat: l.lat, lng: l.lng });
        const b = await getBuilding(p.bbl, p.bin);
        const s = buildingScore(b);
        return {
          ...l,
          score: s.score,
          grade: s.grade,
          openViolations: b.records.filter((r) => r.source === "HPD violation" && r.open).length,
          flags: full ? checkClaims(full.description, b).filter((c) => c.verdict !== "supported").length : null,
          floor: full?.floor ?? null,
        };
      } catch (e) {
        console.error(`score failed for ${l0.street}: ${(e as Error).message}`);
        return { ...l0, score: null, grade: null, openViolations: null, flags: null, floor: null };
      }
    });
    return { area, listings: scored };
  };
  const fresh = await build();
  await cacheSet("areas", slug, fresh);
  return fresh;
}

/** Rent vs. same-size listings from the cached area search the listing appears in. */
export async function comparables(url: string, price: number | null) {
  if (!price) return null;
  for (const slug of Object.keys(NEIGHBORHOODS)) {
    const area = await cacheGet<{ area: { label: string }; listings: ScoredListing[] }>("areas", slug);
    const me = area?.listings.find((l) => l.url.split("?")[0] === url);
    if (!area || !me) continue;
    let near = 0;
    let peers = area.listings.filter((l) => l.price && l.beds === me.beds && l.url !== me.url).map((l) => l.price!);
    if (peers.length < 3) {
      near = 1;
      peers = area.listings.filter((l) => l.price && l.beds != null && me.beds != null && Math.abs(l.beds - me.beds) <= 1 && l.url !== me.url).map((l) => l.price!);
    }
    if (peers.length < 2) return null;
    peers.sort((a, b) => a - b);
    const median = peers[Math.floor(peers.length / 2)];
    return { area: area.area.label, beds: me.beds, near: !!near, count: peers.length, min: peers[0], max: peers[peers.length - 1], median, diff: (price - median) / median };
  }
  return null;
}

/** Which cached neighborhood a listing URL came from, if any. */
export async function areaFor(url: string): Promise<string | null> {
  for (const slug of Object.keys(NEIGHBORHOODS)) {
    const a = await cacheGet<{ listings: ScoredListing[] }>("areas", slug);
    if (a?.listings.some((l) => l.url.split("?")[0] === url)) return slug;
  }
  return null;
}

/** The search-result entry for a listing URL from any cached neighborhood (coordinates, source, kind). */
export async function hintFor(url: string): Promise<ScoredListing | null> {
  for (const slug of Object.keys(NEIGHBORHOODS)) {
    const a = await cacheGet<{ listings: ScoredListing[] }>("areas", slug);
    const l = a?.listings.find((x) => x.url.split("?")[0] === url);
    if (l) return l;
  }
  return null;
}
