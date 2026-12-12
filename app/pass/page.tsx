import { SkylineStrip } from "@/components/brand/SkylineStrip";
import { Header } from "@/components/Header";
import { memberId } from "@/lib/member-id";
import { getPass } from "@/lib/whop";
import { PassView } from "./PassView";

export default async function PassPage({ searchParams }: PageProps<"/pass">) {
  const sp = await searchParams;
  const id = await memberId();
  const pass = id ? await getPass(id) : { active: false };
  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <SkylineStrip />
      <Header hrefs={{ search: "/search" }} />
      <main className="flex flex-1 flex-col px-6 py-10 md:px-10">
        <PassView initial={pass} welcome={sp.welcome === "1"} />
      </main>
    </div>
  );
}
