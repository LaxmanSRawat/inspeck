import { signOut } from "@/lib/bilt/member";

export async function POST(req: Request) {
  await signOut();
  return Response.redirect(new URL("/", req.url), 303);
}
