import "server-only";
import { cached } from "@/lib/cache";
import { buildingScore, checkClaims } from "@/lib/claims";
import { floorCounts, getBuilding } from "@/lib/opendata/building";
import { geocode } from "@/lib/opendata/geo";
import { getListing, NEIGHBORHOODS, searchArea, type SearchListing } from "@/lib/streeteasy";

const boroughFor = (zip: string | null) =>
  !zip ? "New York" : /^11[0-2]/.test(zip) ? "Brooklyn" : /^11[3-6]|^110/.test(zip) ? "Queens" : /^104/.test(zip) ? "Bronx" : /^103/.test(zip) ? "Staten Island" : "Manhattan";

// "East 2nd Street" -> "East 2 Street": GeoSearch mismatches ordinals ("2nd" -> "2 Avenue").
const plainStreet = (s: string) => s.replace(/\b(\d+)(st|nd|rd|th)\b/gi, "$1");

export async function placeFor(street: string, zip: string | null) {
  return cached("places", `${street}-${zip}`, 30 * 24 * 3600_000, async () => {
    const q = plainStreet(street);
    const p = await geocode(`${q}, ${boroughFor(zip)}${zip ? " " + zip : ""}`);
    const house = q.match(/^[\d-]+/)?.[0];
    if (!p || (house && !p.label.startsWith(house.split("-")[0]) && !p.label.includes(house)))
      throw new Error(`Couldn't match ${street} to a building in city records.`);
    return p;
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
    const listings = await searchArea(slug);
    const scored = await pool(listings, 4, async (l0) => {
      let l = l0;
      try {
        // the listing page has the price and description; fetching it here also warms the report
        const full = await getListing(l.url.split("?")[0]).catch(() => null);
        if (full?.price) l = { ...l, price: full.price };
        const p = await placeFor(l.street, l.zip);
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
      } catch {
        return { ...l0, score: null, grade: null, openViolations: null, flags: null, floor: null };
      }
    });
    return { area, listings: scored };
  });
}
