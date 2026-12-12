import { memberId } from "@/lib/member-id";
import { createPassCheckout } from "@/lib/whop";

export async function POST(req: Request) {
  const id = (await memberId(true))!;
  try {
    const url = await createPassCheckout(id, `${new URL(req.url).origin}/pass?welcome=1`);
    return Response.json({ url });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
