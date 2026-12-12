import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";

/** Anonymous per-browser id, used to tie a Whop purchase back to this visitor. */
export async function memberId(create = false): Promise<string | null> {
  const jar = await cookies();
  const v = jar.get("pid")?.value;
  if (v || !create) return v ?? null;
  const id = crypto.randomUUID();
  jar.set("pid", id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return id;
}
