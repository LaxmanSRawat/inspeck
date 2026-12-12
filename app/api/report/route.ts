import { brokerQuestions } from "@/lib/questions";
import { buildReport, comparables } from "@/lib/report";
import { headline } from "@/lib/verdict";

export const maxDuration = 60;

export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("url");
  if (!url || !/^https:\/\/streeteasy\.com\/(building|rental)\//.test(url))
    return Response.json({ error: "Paste a StreetEasy rental link, like streeteasy.com/building/…/3c" }, { status: 400 });
  try {
    const clean = url.split("?")[0];
    const r = await buildReport(clean);
    const [comp] = await Promise.all([comparables(clean, r.listing.price)]);
    return Response.json({ ...r, comp, questions: brokerQuestions(r.claims, r.building, r.listing.floor), headline: headline(r.claims) });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
