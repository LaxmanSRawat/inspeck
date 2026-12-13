import "server-only";
import fs from "node:fs/promises";
import { cached, cacheGet, cacheSet } from "@/lib/cache";

// Bilt Member MCP (https://mcp.bilt.com/mcp), OAuth 2.1 PKCE public client.
// Hackathon scope: one signed-in member per deployment, tokens kept server-side in the cache store.
export const AUTH = "https://www.bilt.com/realms/BILT/protocol/openid-connect/auth";
const TOKEN = "https://www.bilt.com/realms/BILT/protocol/openid-connect/token";
const MCP = process.env.BILT_MCP_URL ?? "https://mcp.bilt.com/mcp";
export const CLIENT_ID = process.env.BILT_MCP_CLIENT_ID ?? "hackathon-connector";
export const REDIRECT = process.env.BILT_MCP_REDIRECT_URI ?? "http://localhost:45454/callback";

type Tokens = { access_token: string; refresh_token?: string; expires_in: number; obtained_at: number };
type Stored = Tokens | { signedOut: true };

async function loadTokens(): Promise<Tokens | null> {
  const t = await cacheGet<Stored>("bilt", "member-tokens");
  if (t && "signedOut" in t) return null;
  if (t) return t;
  try {
    // local dev: tokens from scripts/bilt-login.mjs
    const f = JSON.parse(await fs.readFile(".bilt-token.json", "utf8")) as Tokens;
    await cacheSet("bilt", "member-tokens", f);
    return f;
  } catch {
    return null;
  }
}

export async function signOut() {
  await cacheSet<Stored>("bilt", "member-tokens", { signedOut: true });
  await cacheSet("bilt", "member-context", null);
}

export async function saveTokens(t: Omit<Tokens, "obtained_at">) {
  await cacheSet("bilt", "member-tokens", { ...t, obtained_at: Date.now() });
}

export async function exchangeCode(code: string, verifier: string) {
  const r = await fetch(TOKEN, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT, client_id: CLIENT_ID, code_verifier: verifier }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error(j.error_description ?? "Bilt sign-in failed");
  await saveTokens(j);
}

async function accessToken(): Promise<string | null> {
  const t = await loadTokens();
  if (!t) return null;
  if (Date.now() - t.obtained_at < (t.expires_in - 60) * 1000) return t.access_token;
  if (!t.refresh_token) return null;
  const r = await fetch(TOKEN, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: t.refresh_token, client_id: CLIENT_ID }),
  });
  const j = await r.json();
  if (!j.access_token) return null;
  await saveTokens(j);
  return j.access_token;
}

async function rpc(token: string, sid: string | null, method: string, params: unknown, id?: number) {
  const r = await fetch(MCP, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", accept: "application/json, text/event-stream", ...(sid ? { "mcp-session-id": sid } : {}) },
    body: JSON.stringify({ jsonrpc: "2.0", method, params, ...(id ? { id } : {}) }),
  });
  const text = await r.text();
  const line = text.split("\n").find((l) => l.startsWith("data:"));
  return { sid: r.headers.get("mcp-session-id") ?? sid, body: line ? JSON.parse(line.slice(5)) : text ? JSON.parse(text) : null };
}

/** Call one Member MCP tool. Returns parsed JSON from the tool's text content, or null when signed out. */
export async function callTool<T = unknown>(name: string, args: Record<string, unknown> = {}): Promise<T | null> {
  const token = await accessToken();
  if (!token) return null;
  const init = await rpc(token, null, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "rental-finder", version: "0.1" } }, 1);
  await rpc(token, init.sid, "notifications/initialized", {});
  const res = await rpc(token, init.sid, "tools/call", { name, arguments: args }, 2);
  const text = res.body?.result?.content?.map((c: { text?: string }) => c.text ?? "").join("") ?? "";
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export type MemberContext = { tier: string; nextTier: string | null; points: number; nextTierPoints: number | null; leases: number };

// ---- Demo member (deployed site) ---------------------------------------------------------------
// Bilt's hackathon sign-in can only finish on localhost:45454, so the public site can't sign anyone in.
// Instead, "Sign in with Bilt" there sets a cookie and the site shows a read-only snapshot of the demo
// member's account (tier, points, Bilt Dining near each cached listing), built by /api/bilt/snapshot on a
// local run. No Bilt token ever leaves the demo machine.
export type DemoSnapshot = { context: MemberContext; dining: Record<string, DiningSpot[]>; at: string };
export const DEMO_COOKIE = "bilt_demo";
const diningKey = (lat: number, lng: number) => `dining-${lat.toFixed(3)}-${lng.toFixed(3)}`;

async function demoSnapshot(): Promise<DemoSnapshot | null> {
  try {
    const { cookies } = await import("next/headers");
    if ((await cookies()).get(DEMO_COOKIE)?.value !== "1") return null;
  } catch {
    return null;
  }
  return cacheGet<DemoSnapshot>("bilt-demo", "snapshot");
}

export async function memberContext(): Promise<MemberContext | null> {
  if (!(await loadTokens())) return (await demoSnapshot())?.context ?? null;
  return cached("bilt", "member-context", 10 * 60_000, async () => {
    const [u, l] = await Promise.all([
      callTool<{ data?: Record<string, unknown> }>("get_loyalty_user"),
      callTool<{ leases?: unknown[] }>("list_my_leases"),
    ]);
    const d = u?.data ?? {};
    return {
      tier: String(d.currentTierName ?? "Bilt member"),
      nextTier: (d.nextTierName as string) ?? null,
      points: Number(d.availablePoints ?? 0),
      nextTierPoints: d.nextTierPointThreshold != null ? Number(d.nextTierPointThreshold) : null,
      leases: l?.leases?.length ?? 0,
    };
  }).catch(() => null);
}

export type DiningSpot = { id: string; name: string; description: string; street: string; neighborhood: string | null; miles: number | null; link: string };

export async function diningNear(lat: number, lng: number): Promise<DiningSpot[]> {
  if (!(await loadTokens())) return (await demoSnapshot())?.dining[diningKey(lat, lng)] ?? [];
  return cached("bilt", diningKey(lat, lng), 6 * 3600_000, async () => {
    const r = await callTool<{ data?: { merchants?: Record<string, unknown>[] } }>("omnisearch", {
      query: "neighborhood restaurants and cafes",
      latitude: lat,
      longitude: lng,
      categories: ["DINING"],
      page_size: 10,
    });
    return (r?.data?.merchants ?? []).map((m) => {
      const a = (m.address ?? {}) as Record<string, string>;
      return {
        id: String(m.merchant_catalog_id),
        name: String(m.name),
        description: String(m.description ?? ""),
        street: a.street ?? "",
        neighborhood: a.neighborhood ?? null,
        miles: m.distance_miles != null ? Number(m.distance_miles) : null,
        link: `https://www.bilt.com/rewards/merchant/${m.merchant_catalog_id}`,
      };
    });
  }).catch(() => []);
}

/** Local only: build the read-only demo snapshot from the signed-in member's real data. */
export async function buildDemoSnapshot(points: { lat: number; lng: number }[], onProgress?: (n: number) => void): Promise<DemoSnapshot> {
  const context = await memberContext();
  if (!context) throw new Error("Sign in with Bilt locally first (scripts/bilt-login.mjs).");
  const dining: Record<string, DiningSpot[]> = {};
  let n = 0;
  for (const p of points) {
    const k = diningKey(p.lat, p.lng);
    if (dining[k]) continue;
    dining[k] = await diningNear(p.lat, p.lng);
    onProgress?.(++n);
    await new Promise((r) => setTimeout(r, 1100)); // MCP allows 60 calls a minute
  }
  const snap = { context, dining, at: new Date().toISOString() };
  await cacheSet("bilt-demo", "snapshot", snap);
  return snap;
}
