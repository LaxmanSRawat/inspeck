import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Pidge } from "@/components/brand/Pidge";
import { ClaimList } from "@/components/ClaimList";
import { SaveButton } from "@/components/SaveButton";
import { ScoreRing } from "@/components/ScoreRing";
import { buildReport } from "@/lib/report";
import { CATEGORY_LABEL, headline, ordinal } from "@/lib/verdict";

export const maxDuration = 60;

export default async function ReportPage({ searchParams }: PageProps<"/report">) {
  const sp = await searchParams;
  const url = typeof sp.url === "string" ? sp.url : null;
  if (!url) redirect("/search");
  let r;
  try {
    r = await buildReport(url);
  } catch (e) {
    return <ReportError message={(e as Error).message} />;
  }
  const { listing: l, building: b, score, claims } = r;
  const h = headline(claims);
  const q = `?url=${encodeURIComponent(url)}`;
  const counts = new Map<string, number>();
  for (const rec of b.records) if (rec.category !== "construction" && rec.category !== "other") counts.set(rec.category, (counts.get(rec.category) ?? 0) + 1);
  const weak = [...counts.entries()].sort((a, c) => c[1] - a[1])[0];
  const open = b.records.filter((x) => x.source === "HPD violation" && x.open);
  const hazardous = open.filter((x) => x.severity === "C").length;
  const points = l.price ? l.price * 12 : null; // 1 Bilt point per $1 of rent, up to 100k/yr

  return (
    <div className="flex min-h-dvh flex-col">
      <Header step="report" hrefs={{ search: "/search", building: `/building${q}`, sign: `/before-sign${q}`, movein: `/move-in${q}` }} />
      <main className="grid flex-1 grid-cols-1 gap-10 px-6 py-8 md:px-10 lg:grid-cols-[440px_minmax(0,1fr)]">
        <aside className="flex flex-col gap-5">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-card">
            {l.images[0] && <Image src={l.images[0]} alt={`Photo of ${l.name}`} fill sizes="440px" className="object-cover" priority />}
            <a href={l.url} target="_blank" rel="noreferrer" className="absolute top-3 left-3 rounded-full bg-background/85 px-3 py-1 text-xs text-muted-foreground hover:text-foreground">
              Listing from StreetEasy ↗
            </a>
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-heading text-3xl leading-tight">{l.name}</h1>
            <p className="text-[15px] text-muted-foreground">
              {l.price ? <b className="font-semibold text-foreground">${l.price.toLocaleString()} / month</b> : "Price on request"}
              {l.floor ? ` · ${ordinal(l.floor)} floor` : ""} · {b.floors}-story building{b.yearBuilt ? `, built ${b.yearBuilt}` : ""}
            </p>
            {points && (
              <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                <span className="size-2 shrink-0 rounded-full bg-violet" aria-hidden />
                <span>
                  Paying this rent with Bilt earns about <b className="font-semibold text-foreground">{Math.min(points, 100000).toLocaleString()} points</b> a year
                </span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-5 rounded-3xl border border-line bg-card p-5">
            <ScoreRing score={score.score} />
            <div className="flex flex-col gap-1">
              <span className="text-[13px] text-muted-foreground">Building score</span>
              <span className="font-heading text-2xl leading-none">{score.grade}</span>
              <span className="text-sm text-muted-foreground">
                {weak ? `${CATEGORY_LABEL[weak[0] as keyof typeof CATEGORY_LABEL]} is the weak spot. ` : ""}
                {hazardous ? `${hazardous} immediately hazardous ${hazardous === 1 ? "violation" : "violations"} open.` : "No immediately hazardous violations open."}
              </span>
              <span className="text-xs text-muted-foreground/80">
                From {b.records.length} HPD, 311 and DOB records since {new Date().getFullYear() - 5}
              </span>
            </div>
          </div>
        </aside>

        <section className="flex max-w-2xl flex-col gap-6">
          <div className="flex items-end justify-between gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="rise font-heading text-4xl leading-[1.05] md:text-5xl">{h.title}</h2>
              <p className="rise text-lg text-muted-foreground" style={{ animationDelay: "80ms" }}>
                {h.sub}
              </p>
            </div>
            <Pidge pose="clipboard" size={92} className="hidden shrink-0 md:block" />
          </div>
          <ClaimList claims={claims} />
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href={`/building${q}`} className="flex items-center gap-2 rounded-full bg-mint px-6 py-3.5 font-semibold text-background hover:brightness-110">
              See it floor by floor
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M3 8 H13 M9 4 L13 8 L9 12" />
              </svg>
            </Link>
            <Link href={`/before-sign${q}`} className="rounded-full border border-input px-6 py-3.5 hover:border-foreground">
              Before you sign
            </Link>
            <SaveButton item={{ url, name: l.name, score: score.score, records: b.records.length }} />
          </div>
        </section>
      </main>
    </div>
  );
}

function ReportError({ message }: { message: string }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header step="report" hrefs={{ search: "/search" }} />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <Pidge pose="look" size={120} />
        <h1 className="font-heading text-4xl">I couldn&apos;t read that listing.</h1>
        <p className="max-w-md text-muted-foreground">{message}</p>
        <Link href="/search" className="rounded-full bg-mint px-6 py-3 font-semibold text-background">
          Browse a neighborhood instead
        </Link>
      </main>
    </div>
  );
}
