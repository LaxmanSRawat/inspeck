import { memberId } from "@/lib/member-id";
import { getPass } from "@/lib/whop";

export async function GET() {
  const id = await memberId();
  return Response.json(id ? await getPass(id) : { active: false });
}
