import { getSession } from "@/lib/bilt/checkout";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return Response.json({ error: "missing id" }, { status: 400 });
  try {
    const s = await getSession(id);
    return Response.json({ status: s.status, subtotalCents: s.amounts?.subtotalCents ?? null });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
