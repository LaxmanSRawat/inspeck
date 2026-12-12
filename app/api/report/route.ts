import { buildReport } from "@/lib/report";

export const maxDuration = 60;

export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("url");
  if (!url || !/^https:\/\/streeteasy\.com\/(building|rental)\//.test(url))
    return Response.json({ error: "Paste a StreetEasy rental link, like streeteasy.com/building/…/3c" }, { status: 400 });
  try {
    return Response.json(await buildReport(url.split("?")[0]));
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
