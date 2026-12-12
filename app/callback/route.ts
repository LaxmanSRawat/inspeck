import { cookies } from "next/headers";
import { exchangeCode } from "@/lib/bilt/member";

// Bilt's hackathon client only allows http://localhost:45454/callback, so sign-in completes on a local run.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const jar = await cookies();
  const [state, verifier] = (jar.get("bilt_pkce")?.value ?? "").split(".");
  jar.delete("bilt_pkce");
  const code = u.searchParams.get("code");
  if (!code || !verifier || u.searchParams.get("state") !== state) return Response.redirect(new URL("/?signin=failed", u), 302);
  try {
    await exchangeCode(code, verifier);
  } catch {
    return Response.redirect(new URL("/?signin=failed", u), 302);
  }
  return Response.redirect(new URL("/search", u), 302);
}
