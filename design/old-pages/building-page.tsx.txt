import Link from "next/link";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { BuildingView } from "@/components/BuildingView";
import { Pidge } from "@/components/brand/Pidge";
import { buildReport } from "@/lib/report";
import { CATEGORY_LABEL, ordinal } from "@/lib/verdict";

export const maxDuration = 60;

export default async function BuildingPage({ searchParams }: PageProps<"/building">) {
  const sp = await searchParams;
  const url = typeof sp.url === "string" ? sp.url : null;
  if (!url) redirect("/search");
  const r = await buildReport(url);
  const q = `?url=${encodeURIComponent(url)}`;
  const { listing: l, building: b, place, floors } = r;
  const unit = l.floor && l.floor <= b.floors ? l.floor : null;
  const mine = unit ? b.records.filter((x) => x.floor === unit) : [];
  const worst = new Map<string, number>();
  for (const x of mine) worst.set(x.category, (worst.get(x.category) ?? 0) + 1);
  const top = [...worst.entries()].sort((a, c) => c[1] - a[1])[0];
  const avg = floors.slice(1).reduce((s, f) => s + f.count, 0) / Math.max(1, floors.length - 1);
  const line = !unit
    ? "Tap a floor to see what's been reported there."
    : mine.length > avg * 1.2 && top
      ? `Your floor has more trouble than most. ${CATEGORY_LABEL[top[0] as keyof typeof CATEGORY_LABEL]} comes up ${top[1]} times. Worth asking.`
      : mine.length
        ? `Your floor is about average for this building.`
        : `Nothing on record for your floor. Nice.`;

  return (
    <div className="flex h-dvh flex-col">
      <Header step="building" hrefs={{ search: "/search", report: `/report${q}`, sign: `/before-sign${q}`, movein: `/move-in${q}` }} />
      <main className="flex min-h-0 flex-1 flex-col gap-5 px-6 py-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-4xl leading-tight">Floor by floor</h1>
            <p className="text-sm text-muted-foreground">
              {l.name} · HPD complaints and violations since {new Date().getFullYear() - 5}. Drag to turn the building.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href={`/report${q}`} className="rounded-full border border-input px-5 py-2.5 text-sm hover:border-foreground">
              Back to the report
            </Link>
            <Link href={`/before-sign${q}`} className="rounded-full bg-mint px-5 py-2.5 text-sm font-semibold text-background hover:brightness-110">
              Before you sign
            </Link>
          </div>
        </div>
        <BuildingView
          footprint={b.footprint}
          center={[place.lng, place.lat]}
          floors={floors}
          heightFt={b.heightFt}
          records={b.records}
          unitFloor={unit}
          unitLabel={l.unit ? `Unit ${l.unit}, ${ordinal(unit ?? 0)} floor` : null}
        />
        <div className="pointer-events-none fixed right-8 bottom-6 hidden items-end gap-2 xl:flex">
          <span className="max-w-60 rounded-2xl rounded-br-sm bg-foreground px-3.5 py-2 font-hand text-lg leading-tight text-background">{line}</span>
          <Pidge pose="hardhat" size={84} />
        </div>
      </main>
    </div>
  );
}
