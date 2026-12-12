import { cacheGet, cacheSet } from "@/lib/cache";
import { setPass, verifyWebhook } from "@/lib/whop";

// Whop -> Netlify Function. Unlocks Block Pass when a membership becomes active.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers)) return new Response("bad signature", { status: 401 });
  const id = req.headers.get("webhook-id")!;
  if (await cacheGet("whop-events", id)) return new Response("ok"); // at-least-once delivery
  const evt = JSON.parse(raw) as { type: string; data?: { id?: string; status?: string; metadata?: Record<string, string>; created_at?: string } };
  const member = evt.data?.metadata?.member;
  if (member) {
    if (evt.type === "membership.activated" || evt.type === "membership.went_valid" || evt.type === "payment.succeeded")
      await setPass(member, { active: true, membershipId: evt.data?.id, since: new Date().toISOString(), event: evt.type });
    if (evt.type === "membership.deactivated" || evt.type === "membership.went_invalid") await setPass(member, { active: false, event: evt.type });
  }
  await cacheSet("whop-events", id, { type: evt.type, at: Date.now() });
  return new Response("ok");
}
