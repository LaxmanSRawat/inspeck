import { scoredArea } from "@/lib/report";

export const maxDuration = 60;

export async function GET(req: Request) {
  const area = new URL(req.url).searchParams.get("area") ?? "east-village";
  try {
    return Response.json(await scoredArea(area));
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
