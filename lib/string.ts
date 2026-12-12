import "server-only";

/** Fetch a page through String (usestring.ai). Returns raw HTML. */
export async function fetchPage(url: string, timeoutMs = 60_000): Promise<string> {
  const key = process.env.STRING_API_KEY;
  if (!key) throw new Error("Missing STRING_API_KEY");
  const r = await fetch("https://request.usestring.ai/v1/fetch", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ url }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!r.ok) throw new Error(`String ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const j = (await r.json()) as { statusCode?: number; data?: string };
  if (!j.data || (j.statusCode && j.statusCode >= 400)) throw new Error(`String fetched ${url} with status ${j.statusCode}`);
  return j.data;
}
