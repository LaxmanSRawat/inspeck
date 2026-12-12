import "server-only";
import crypto from "node:crypto";
import { cacheGet, cacheSet } from "@/lib/cache";

// Whop Current API. WHOP_API_BASE switches between production and sandbox.
const BASE = process.env.WHOP_API_BASE ?? "https://api.whop.com/api/v1";
const CHECKOUT_HOST = BASE.includes("sandbox") ? "https://sandbox.whop.com" : "https://whop.com";

async function whop<T>(path: string, init: RequestInit = {}): Promise<T> {
  const r = await fetch(BASE + path, {
    ...init,
    headers: { authorization: `Bearer ${process.env.WHOP_API_KEY}`, "content-type": "application/json", "api-version-date": "2026-11-04-1", ...(init.headers ?? {}) },
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Whop ${path}: ${j.error?.message ?? r.status}`);
  return j as T;
}

/** Hosted checkout for the Block Pass plan; metadata comes back on the membership webhook. */
export async function createPassCheckout(member: string, redirectUrl: string) {
  const plan = process.env.WHOP_PLAN_ID;
  if (!plan) throw new Error("Block Pass plan isn't set up yet (WHOP_PLAN_ID).");
  const c = await whop<{ id: string; purchase_url?: string }>("/checkout_configurations", {
    method: "POST",
    body: JSON.stringify({ variant_id: plan, redirect_url: redirectUrl, metadata: { member } }),
  });
  return c.purchase_url ?? `${CHECKOUT_HOST}/checkout/${c.id}/`;
}

/** Standard Webhooks check, Whop flavor: HMAC-SHA256 keyed by the whole ws_ secret string. */
export function verifyWebhook(raw: string, h: Headers): boolean {
  const secret = process.env.WHOP_WEBHOOK_SECRET;
  const id = h.get("webhook-id"), ts = h.get("webhook-timestamp"), sig = h.get("webhook-signature");
  if (!secret || !id || !ts || !sig) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const expected = crypto.createHmac("sha256", Buffer.from(secret, "utf8")).update(`${id}.${ts}.${raw}`).digest();
  return sig.split(" ").some((part) => {
    const [, b64] = part.split(",");
    if (!b64) return false;
    const got = Buffer.from(b64, "base64");
    return got.length === expected.length && crypto.timingSafeEqual(got, expected);
  });
}

export type PassState = { active: boolean; membershipId?: string; since?: string; event?: string };

export const getPass = async (member: string) => (await cacheGet<PassState>("passes", member)) ?? { active: false };
export const setPass = (member: string, s: PassState) => cacheSet("passes", member, s);
