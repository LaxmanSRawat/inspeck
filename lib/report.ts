import "server-only";
import { cached, cacheGet } from "@/lib/cache";
import { buildingScore, checkClaims } from "@/lib/claims";
import { floorCounts, getBuilding } from "@/lib/opendata/building";
import { geocode, reverse } from "@/lib/opendata/geo";
import { getListing, NEIGHBORHOODS, searchStreetEasy, type SearchListing } from "@/lib/streeteasy";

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

export async function buildReport(url: string) {
  const listing = await getListing(url);
  const place = await placeFor(listing.street, listing.zip);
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

export async function scoredArea(slug: string): Promise<{ area: (typeof NEIGHBORHOODS)[string]; listings: ScoredListing[] }> {
  const area = NEIGHBORHOODS[slug];
  if (!area) throw new Error("Unknown neighborhood");
  return cached("areas", slug, 12 * 3600_000, async () => {
    const listings = await searchStreetEasy(slug);
    const scored = await pool(listings, 4, async (l0) => {
      let l = l0;
      try {
        // the listing page has the price and description; fetching it here also warms the report
        const full = await getListing(l.url.split("?")[0]).catch(() => null);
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
  });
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
