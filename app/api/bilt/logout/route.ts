import { cookies } from "next/headers";
import { DEMO_COOKIE, signOut } from "@/lib/bilt/member";

export async function POST(req: Request) {
  (await cookies()).delete(DEMO_COOKIE);
  // the real token store only exists on the local demo run
  if (!process.env.NETLIFY) await signOut();
  return Response.redirect(new URL("/", req.url), 303);
}
