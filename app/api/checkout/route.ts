import crypto from "node:crypto";
import { createSession } from "@/lib/bilt/checkout";
import { BUNDLE } from "@/lib/movein";

export async function POST(req: Request) {
  const { skus, listingUrl, listingName, details } = (await req.json()) as { skus: string[]; listingUrl: string; listingName?: string; details?: Record<string, string> };
  const items = BUNDLE.filter((b) => skus.includes(b.sku));
  if (!items.length) return Response.json({ error: "Pick at least one item." }, { status: 400 });
  const origin = new URL(req.url).origin;
  const q = `url=${encodeURIComponent(listingUrl)}`;
  const orderId = `movein_${Date.now().toString(36)}_${crypto.randomBytes(3).toString("hex")}`;
  try {
    const s = await createSession({
      customerId: "guest_" + crypto.randomBytes(6).toString("hex"),
      orderId,
      items: items.map((i) => ({ sku: i.sku, title: i.name, cents: i.cents })),
      successUrl: `${origin}/block?${q}`,
      cancelUrl: `${origin}/move-in?${q}`,
      metadata: {
        listing: (listingName ?? listingUrl).slice(0, 120),
        ...Object.fromEntries(Object.entries(details ?? {}).slice(0, 6).map(([k, v]) => [k.slice(0, 40), String(v).slice(0, 120)])),
      },
    });
    return Response.json(s);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
