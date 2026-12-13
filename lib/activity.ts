import "server-only";
import fs from "node:fs/promises";
import path from "node:path";

/**
 * Anonymous activity log: one small JSON record per page view or action, in Netlify Blobs
 * (store "activity", keyed by day), or .cache/activity/ under plain `next dev`.
 * No names, emails, IPs or cookies: a visitor is a random id the browser keeps in localStorage.
 */
export type ActivityEvent = {
  t: number; // ms since epoch
  name: string; // "pageview" or an action, e.g. "bookmark"
  path: string;
  visitor: string;
  session: string;
  ref?: string; // referring site (host only), first page of a session
  utm?: string;
  props?: Record<string, string | number | boolean>;
  country?: string;
  city?: string;
  device?: "mobile" | "tablet" | "desktop";
  browser?: string;
  os?: string;
};

const STORE = "activity";
const onNetlify = () => !!(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT);

async function store() {
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name: STORE, consistency: "strong" });
}

const day = (t: number) => new Date(t).toISOString().slice(0, 10);

export async function record(e: ActivityEvent) {
  const key = `${day(e.t)}/${e.t}-${Math.random().toString(36).slice(2, 8)}`;
  if (onNetlify()) {
    await (await store()).setJSON(key, e);
    return;
  }
  const file = path.join(process.cwd(), ".cache", STORE, key + ".json");
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(e));
}

/** Every event from the last `days` days (newest first), capped so the dashboard stays quick. */
export async function recent(days = 7, cap = 5000): Promise<ActivityEvent[]> {
  const prefixes = Array.from({ length: days }, (_, i) => day(Date.now() - i * 86_400_000));
  const out: ActivityEvent[] = [];
  if (onNetlify()) {
    const s = await store();
    for (const p of prefixes) {
      const { blobs } = await s.list({ prefix: p + "/" });
      const keys = blobs.map((b) => b.key).sort().reverse();
      for (let i = 0; i < keys.length && out.length < cap; i += 50) {
        const got = await Promise.all(keys.slice(i, i + 50).map((k) => s.get(k, { type: "json" }).catch(() => null)));
        out.push(...(got.filter(Boolean) as ActivityEvent[]));
      }
      if (out.length >= cap) break;
    }
  } else {
    for (const p of prefixes) {
      const dir = path.join(process.cwd(), ".cache", STORE, p);
      const files = await fs.readdir(dir).catch(() => [] as string[]);
      for (const f of files) out.push(JSON.parse(await fs.readFile(path.join(dir, f), "utf8")));
    }
  }
  return out.sort((a, b) => b.t - a.t).slice(0, cap);
}

/** Device, browser and OS from the user agent, coarse on purpose. */
export function parseAgent(ua: string): Pick<ActivityEvent, "device" | "browser" | "os"> {
  const device = /iPad|Tablet/i.test(ua) ? "tablet" : /Mobi|Android|iPhone/i.test(ua) ? "mobile" : "desktop";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Other";
  const os = /iPhone|iPad|iOS/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "Other";
  return { device, browser, os };
}

export const isBot = (ua: string) => !ua || /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|curl|wget|python|node-fetch/i.test(ua);
