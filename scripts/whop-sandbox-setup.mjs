// One-time Whop sandbox setup for Block Pass: product, $4.99/month plan (no signup fee), webhook.
// Reads WHOP_SANDBOX_API_KEY from .env, prints the env values to set. Never prints secrets in full.
import fs from "node:fs";

const env = Object.fromEntries(
  fs.readFileSync(".env", "utf8").split("\n").filter((l) => l.includes("=") && !l.startsWith("#")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const KEY = env.WHOP_SANDBOX_API_KEY;
if (!KEY) throw new Error("Add WHOP_SANDBOX_API_KEY to .env first (sandbox.whop.com/dashboard/developer).");
const BASE = "https://sandbox-api.whop.com/api/v1";
const SITE = process.argv[2] ?? "https://eeg-rental-finder.netlify.app";

async function whop(path, body) {
  const r = await fetch(BASE + path, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${KEY}`, "content-type": "application/json", "api-version-date": "2026-11-04-1" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`${path}: ${JSON.stringify(j).slice(0, 300)}`);
  return j;
}

const me = await whop("/accounts/me");
const product = await whop("/products", {
  title: "Block Pass",
  headline: "Keep watch on every NYC building you love",
  description: "Unlimited listing fact-checks, full complaint history, saved buildings re-checked nightly, and alerts when a saved building gets a new complaint.",
  visibility: "hidden",
});
// renewal plan: initial_price is a one-time signup fee on top of the first period, so it's 0
const plan = await whop("/variants", {
  product_id: product.id,
  title: "Block Pass monthly",
  billing_type: "renewal",
  billing_period: 30,
  initial_price: 0,
  renewal_price: 4.99,
  currency: "usd",
  release_method: "buy_now",
  visibility: "visible",
});
const hook = await whop("/webhooks", {
  account_id: me.id,
  url: `${SITE}/api/whop/webhook`,
  events: ["membership.activated", "membership.deactivated", "payment.succeeded"],
});
console.log(`account   ${me.id} (${me.title})`);
console.log(`product   ${product.id}`);
console.log(`plan      ${plan.id}  ${plan.purchase_url ?? ""}`);
console.log(`webhook   ${hook.id} -> ${SITE}/api/whop/webhook`);
fs.writeFileSync(
  ".whop-sandbox.json",
  JSON.stringify({ WHOP_API_BASE: BASE, WHOP_PLAN_ID: plan.id, WHOP_WEBHOOK_SECRET: hook.webhook_secret ?? hook.secret ?? "" }, null, 1),
  { mode: 0o600 },
);
console.log("wrote .whop-sandbox.json (git-ignored): apply it to .env and Netlify env");
