import { after } from "next/server";
import { isBot, parseAgent, record, type ActivityEvent } from "@/lib/activity";

/** Where the visitor is, from Netlify's geo header (country and city only). */
function geo(h: Headers): { country?: string; city?: string } {
  const raw = h.get("x-nf-geo");
  if (raw) {
    try {
      const g = JSON.parse(Buffer.from(raw, "base64").toString("utf8")) as { country?: { code?: string; name?: string }; city?: string };
      return { country: g.country?.name ?? g.country?.code, city: g.city };
    } catch {}
  }
  return { country: h.get("x-country") ?? undefined };
}

const str = (v: unknown, max = 300) => (typeof v === "string" ? v.slice(0, max) : undefined);

export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  if (isBot(ua)) return new Response(null, { status: 204 });
  let b: Record<string, unknown>;
  try {
    b = JSON.parse(await req.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  const name = str(b.name, 40);
  const visitor = str(b.visitor, 40);
  const session = str(b.session, 40);
  if (!name || !visitor || !session) return new Response(null, { status: 400 });
  const props: Record<string, string | number | boolean> = {};
  if (b.props && typeof b.props === "object")
    for (const [k, v] of Object.entries(b.props as Record<string, unknown>).slice(0, 10))
      if (["string", "number", "boolean"].includes(typeof v)) props[k.slice(0, 40)] = typeof v === "string" ? v.slice(0, 200) : (v as number | boolean);
  const e: ActivityEvent = {
    t: Date.now(),
    name,
    path: str(b.path) ?? "/",
    visitor,
    session,
    ref: str(b.ref, 120),
    utm: str(b.utm, 120),
    props: Object.keys(props).length ? props : undefined,
    ...geo(req.headers),
    ...parseAgent(ua),
  };
  after(() => record(e).catch(() => undefined));
  return new Response(null, { status: 204 });
}
