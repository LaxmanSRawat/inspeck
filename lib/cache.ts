import "server-only";
import fs from "node:fs/promises";
import path from "node:path";

// Key-value JSON cache. Netlify Blobs in production (and under `netlify dev`),
// a local .cache/ folder under plain `next dev`.
type Entry<T> = { at: number; value: T };

async function blobStore(name: string) {
  if (!process.env.NETLIFY && !process.env.NETLIFY_BLOBS_CONTEXT) return null;
  try {
    const { getStore } = await import("@netlify/blobs");
    return getStore({ name });
  } catch {
    return null;
  }
}

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error("blob timeout")), ms))]);

const safe = (k: string) => k.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 200);

export async function cacheGet<T>(store: string, key: string, maxAgeMs?: number): Promise<T | null> {
  let e: Entry<T> | null = null;
  const b = await blobStore(store);
  if (b) e = (await withTimeout(b.get(safe(key), { type: "json" }), 4000).catch(() => null)) as Entry<T> | null;
  else {
    try {
      e = JSON.parse(await fs.readFile(path.join(process.cwd(), ".cache", store, safe(key) + ".json"), "utf8"));
    } catch {
      e = null;
    }
  }
  if (!e) return null;
  if (maxAgeMs && Date.now() - e.at > maxAgeMs) return null;
  return e.value;
}

export async function cacheSet<T>(store: string, key: string, value: T): Promise<void> {
  const e: Entry<T> = { at: Date.now(), value };
  const b = await blobStore(store);
  if (b) await withTimeout(b.setJSON(safe(key), e), 4000).catch(() => undefined);
  else {
    const dir = path.join(process.cwd(), ".cache", store);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, safe(key) + ".json"), JSON.stringify(e));
  }
}

/** Return cached value or compute, store and return it. */
export async function cached<T>(store: string, key: string, maxAgeMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = await cacheGet<T>(store, key, maxAgeMs);
  if (hit !== null) return hit;
  const v = await fn();
  await cacheSet(store, key, v);
  return v;
}
