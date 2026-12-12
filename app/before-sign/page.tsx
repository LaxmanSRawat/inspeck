import Link from "next/link";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Pidge } from "@/components/brand/Pidge";
import { brokerQuestions } from "@/lib/questions";
import { buildReport, comparables } from "@/lib/report";
import { CopyButton } from "./CopyButton";

export const maxDuration = 60;
const $ = (n: number) => `$${n.toLocaleString()}`;

export default async function BeforeSignPage({ searchParams }: PageProps<"/before-sign">) {
  const sp = await searchParams;
  const url = typeof sp.url === "string" ? sp.url : null;
  if (!url) redirect("/search");
  const r = await buildReport(url);
  const q = `?url=${encodeURIComponent(url)}`;
  const qs = brokerQuestions(r.claims, r.building, r.listing.floor);
  const comp = await comparables(url, r.listing.price);
  const copy = qs.map((x, i) => `${i + 1}. ${x.text}`).join("\n");
  const pct = comp ? Math.round(comp.diff * 100) : 0;
  const pos = comp ? Math.min(100, Math.max(0, ((r.listing.price! - comp.min) / Math.max(1, comp.max - comp.min)) * 100)) : 0;
  const medPos = comp ? ((comp.median - comp.min) / Math.max(1, comp.max - comp.min)) * 100 : 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <Header step="sign" hrefs={{ search: "/search", report: `/report${q}`, building: `/building${q}`, movein: `/move-in${q}` }} />
      <main className="grid flex-1 grid-cols-1 gap-10 px-6 py-8 md:px-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h1 className="rise font-heading text-4xl leading-[1.05] md:text-5xl">Before you sign, ask these.</h1>
            <p className="rise text-lg text-muted-foreground" style={{ animationDelay: "80ms" }}>
              Written from this building&apos;s own record, so the broker can&apos;t brush them off.
            </p>
          </div>
          {qs.length ? (
            <ol className="flex flex-col gap-3">
              {qs.map((x, i) => (
                <li key={i} className="rise flex gap-4 rounded-2xl border border-line bg-card p-4" style={{ animationDelay: `${150 + i * 120}ms` }}>
                  <span className="h-fit shrink-0 rounded-md border border-input px-2 py-0.5 text-[11px] font-semibold tracking-wide text-muted-foreground">{x.source}</span>
                  <span className="text-[15px] leading-relaxed">{x.text}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="rounded-2xl border border-line p-5 text-muted-foreground">The record backs this listing up. Still, ask for the last heat inspection and any open violations in writing.</p>
          )}
          {qs.length > 0 && (
            <div className="flex flex-wrap gap-3">
              <CopyButton text={copy} />
              <a
                href={`mailto:?subject=${encodeURIComponent(`Questions about ${r.listing.name}`)}&body=${encodeURIComponent(`Hi,\n\nBefore I sign, could you help with a few questions about ${r.listing.name}?\n\n${copy}\n\nThanks!`)}`}
                className="rounded-full border border-input px-5 py-2.5 text-sm hover:border-foreground"
              >
                Email to the broker
              </a>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-5">
          <div className="flex flex-col gap-4 rounded-3xl border border-line bg-card p-6">
            <h2 className="font-heading text-3xl">Is {r.listing.price ? $(r.listing.price) : "the rent"} fair?</h2>
            {comp ? (
              <>
                <p className="text-sm text-muted-foreground">
                  {comp.count} {comp.near ? "similar-size listings" : comp.beds === 0 ? "other studios" : `other ${comp.beds}BRs`} in {comp.area} we fact-checked tonight
                </p>
                <div className="relative mt-6 mb-8 h-2 rounded-full bg-line">
                  <span className="absolute -top-6 -translate-x-1/2 text-xs whitespace-nowrap text-muted-foreground" style={{ left: `${medPos}%` }}>
                    median {$(comp.median)}
                  </span>
                  <span className="absolute top-1/2 h-4 w-px -translate-y-1/2 bg-muted-foreground" style={{ left: `${medPos}%` }} />
                  <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-mint" style={{ left: `${pos}%` }} />
                  <span className="absolute top-4 -translate-x-1/2 text-xs whitespace-nowrap text-mint" style={{ left: `${pos}%` }}>
                    this one
                  </span>
                  <span className="absolute top-4 left-0 text-xs text-muted-foreground">{$(comp.min)}</span>
                  <span className="absolute top-4 right-0 text-xs text-muted-foreground">{$(comp.max)}</span>
                </div>
                <p className="text-[15px]">
                  {pct > 3
                    ? `About ${pct}% above the median. Room to ask for a lower rent or a free month.`
                    : pct < -25
                      ? `About ${-pct}% below the median. Unusually cheap: never pay before you've seen it in person.`
                      : pct < -3
                        ? `About ${-pct}% below the median. A fair price for the area.`
                        : "Right around the median."}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Not enough similar listings in our cached neighborhoods to compare yet.</p>
            )}
          </div>
          <div className="flex items-center justify-between gap-4">
            <Link href={`/move-in${q}`} className="rounded-full bg-mint px-6 py-3.5 font-semibold text-background hover:brightness-110">
              I&apos;m taking it. Plan my move
            </Link>
            <div className="hidden items-end gap-2 md:flex">
              <span className="rounded-2xl rounded-br-sm bg-foreground px-3.5 py-2 font-hand text-lg leading-tight text-background">
                Get answers
                <br />
                in writing. Always.
              </span>
              <Pidge pose="clipboard" size={80} />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
