import "server-only";
import crypto from "node:crypto";

// Bilt Checkout (staging, hosted, guest). See docs/BILT_CHECKOUT.md.
const TOKEN_URL = process.env.BILT_CHECKOUT_TOKEN_URL ?? "https://staging.biltrewards.com/realms/enterprise-partner/protocol/openid-connect/token";
const API = process.env.BILT_CHECKOUT_API_BASE ?? "https://staging.partnerapi.biltrewards.com";
// .env parsers can treat "#..." as a comment, so rebuild the fragment if it was cut off
const PAGE = (() => {
  const p = process.env.BILT_CHECKOUT_PAGE_URL || "https://staging.biltrewards.com/checkout/{sessionId}";
  return p.includes("{launchCode}") ? p : p.replace(/#.*$/, "") + "#launchCode={launchCode}";
})();

let token: { value: string; until: number } | null = null;

async function accessToken() {
  if (token && Date.now() < token.until) return token.value;
  const r = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.BILT_CHECKOUT_CLIENT_ID ?? "partner-bilt-hackathon",
      client_secret: process.env.BILT_CHECKOUT_CLIENT_SECRET ?? "",
    }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error(`Bilt token: ${j.error_description ?? r.status}`);
  token = { value: j.access_token, until: Date.now() + (j.expires_in - 60) * 1000 };
  return token.value;
}

export type LineItem = { sku: string; title: string; cents: number; quantity?: number };

export async function createSession(opts: { customerId: string; orderId: string; items: LineItem[]; successUrl: string; cancelUrl: string; metadata?: Record<string, string> }) {
  const r = await fetch(`${API}/partner/checkout/v1/checkout-sessions`, {
    method: "POST",
    headers: { authorization: `Bearer ${await accessToken()}`, "content-type": "application/json", "idempotency-key": crypto.randomUUID() },
    body: JSON.stringify({
      integratorCustomerId: opts.customerId,
      orderId: opts.orderId,
      lineItems: opts.items.map((i) => ({
        integratorSkuId: i.sku,
        title: i.title,
        lineItemType: "PRODUCT",
        quantity: i.quantity ?? 1,
        unitPriceCents: i.cents,
        amountCents: i.cents * (i.quantity ?? 1),
        currency: "USD",
      })),
      redirectOverrides: { paymentSuccess: opts.successUrl, sessionCancel: opts.cancelUrl, sessionExpired: opts.cancelUrl },
      metadata: opts.metadata ?? {},
    }),
  });
  const j = await r.json();
  if (!r.ok || !j.data?.sessionId) throw new Error(`Bilt Checkout: ${j.error?.code ?? r.status} ${j.error?.message ?? ""}`);
  const { sessionId, launchCode } = j.data as { sessionId: string; launchCode: string };
  return { sessionId, checkoutUrl: PAGE.replace("{sessionId}", sessionId).replace("{launchCode}", launchCode) };
}

export async function getSession(sessionId: string) {
  const r = await fetch(`${API}/partner/checkout/v1/checkout-sessions/${encodeURIComponent(sessionId)}`, {
    headers: { authorization: `Bearer ${await accessToken()}` },
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Bilt session read: ${j.error?.code ?? r.status}`);
  return j.data as { sessionId: string; status: string; orderId: string; amounts?: { subtotalCents: number }; checkoutPaymentId?: string | null };
}
