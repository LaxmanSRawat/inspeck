import crypto from "node:crypto";
import { cookies } from "next/headers";
import { AUTH, CLIENT_ID, REDIRECT } from "@/lib/bilt/member";

export async function GET(req: Request) {
  // Bilt's hackathon client only accepts http://localhost:45454/callback, so sign-in can only finish
  // on a local run on that port. Elsewhere, explain instead of sending people to a dead end.
  const here = new URL(req.url);
  if (here.host !== new URL(REDIRECT).host) return Response.redirect(new URL("/?signin=local-only", here), 302);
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
