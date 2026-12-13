import { scoredArea } from "@/lib/report";

export const maxDuration = 60;

export async function GET(req: Request) {
  const u = new URL(req.url);
  const area = u.searchParams.get("area") ?? "east-village";
  // ?refresh=1 rebuilds the saved copy; only used from scripts/refresh-areas.sh against a local run
  const refresh = u.searchParams.get("refresh") === "1" && !process.env.NETLIFY;
  try {
    return Response.json(await scoredArea(area, refresh));
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
