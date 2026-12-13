import { buildDemoSnapshot } from "@/lib/bilt/member";
import { cacheGet } from "@/lib/cache";
import { placeFor, type ScoredListing } from "@/lib/report";
import { NEIGHBORHOODS } from "@/lib/streeteasy";

export const maxDuration = 900;

// Local only: snapshot the signed-in member's tier, points and Bilt Dining near every cached listing,
// for the deployed site's demo sign-in. Push the result with: npx netlify blobs:set bilt-demo snapshot --input .cache/bilt-demo/snapshot.json
export async function POST() {
  if (process.env.NETLIFY) return new Response("local only", { status: 404 });
  const points: { lat: number; lng: number }[] = [];
  for (const slug of Object.keys(NEIGHBORHOODS)) {
    const a = await cacheGet<{ listings: ScoredListing[] }>("areas", slug);
    for (const l of a?.listings ?? []) {
      // pages look dining up by the building's geocoded point, so snapshot that point
      const p = await placeFor(l.street, l.zip, { lat: l.lat, lng: l.lng }).catch(() => null);
      if (p) points.push({ lat: p.lat, lng: p.lng });
    }
  }
  const snap = await buildDemoSnapshot(points);
  return Response.json({ tier: snap.context.tier, points: snap.context.points, places: Object.keys(snap.dining).length });
}
