import "server-only";

export type Place = { label: string; bbl: string; bin: string; lat: number; lng: number; zip?: string };

/** NYC GeoSearch: address -> BBL, BIN, coordinates. */
export async function geocode(address: string): Promise<Place | null> {
  const r = await fetch(`https://geosearch.planninglabs.nyc/v2/search?${new URLSearchParams({ text: address, size: "1" })}`);
  if (!r.ok) return null;
  const f = (await r.json()).features?.[0];
  const pad = f?.properties?.addendum?.pad;
  if (!pad?.bbl) return null;
  const [lng, lat] = f.geometry.coordinates;
  return { label: f.properties.label, bbl: pad.bbl, bin: pad.bin, lat, lng, zip: f.properties.postalcode };
}
