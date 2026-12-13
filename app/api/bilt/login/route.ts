import crypto from "node:crypto";
import { cookies } from "next/headers";
import { AUTH, CLIENT_ID, DEMO_COOKIE, REDIRECT } from "@/lib/bilt/member";

export async function GET(req: Request) {
  // Bilt's hackathon client only accepts http://localhost:45454/callback, so real sign-in only finishes
  // on a local run on that port. Anywhere else, sign in as the read-only demo member (see lib/bilt/member.ts).
  const here = new URL(req.url);
  if (here.host !== new URL(REDIRECT).host) {
    (await cookies()).set(DEMO_COOKIE, "1", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
    const back = req.headers.get("referer");
    return Response.redirect(back && new URL(back).host === here.host ? back : new URL("/", here), 302);
  }
  const verifier = crypto.randomBytes(32).toString("base64url");
  const state = crypto.randomBytes(12).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  const jar = await cookies();
  jar.set("bilt_pkce", `${state}.${verifier}`, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 600 });
  const url = `${AUTH}?${new URLSearchParams({
    response_type: "code",
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT,
    scope: "member:account:manage openid offline_access",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    resource: "https://mcp.bilt.com/mcp",
  })}`;
  return Response.redirect(url, 302);
}
