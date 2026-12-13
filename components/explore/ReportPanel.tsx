"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Pidge } from "@/components/brand/Pidge";
import { scoreColor } from "@/components/ScoreBadge";
import type { ClaimResult } from "@/lib/claims";
import type { FullReport } from "@/lib/explore-types";
import { toggleSaved, useSaved } from "@/lib/saved";
import type { Source } from "@/lib/streeteasy";
import { cn } from "@/lib/utils";
import { CATEGORY_LABEL, ordinal } from "@/lib/verdict";
import { SourceTags } from "./SourceTags";

const $ = (n: number) => `$${n.toLocaleString()}`;
const VERDICT = {
  contradicted: { label: "Doesn't hold up", cls: "text-flag" },
  undisclosed: { label: "Not mentioned", cls: "text-amber" },
  supported: { label: "Checks out", cls: "text-mint" },
} as const;

function Carousel({ images, alt }: { images: string[]; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const go = (d: number) => {
    const el = ref.current;
    if (!el) return;
    const n = Math.max(0, Math.min(images.length - 1, i + d));
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
    setI(n);
  };
  if (!images.length) return <div className="aspect-[16/9] rounded-3xl border border-line bg-card" />;
  return (
    <div className="group relative">
      <div ref={ref} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex aspect-[16/9] snap-x snap-mandatory overflow-x-auto rounded-3xl [scrollbar-width:none]">
        {images.map((src, k) => (
          <div key={src} className="relative w-full shrink-0 snap-center">
            <Image src={src} alt={k === 0 ? alt : ""} fill sizes="50vw" className="object-cover" priority={k === 0} />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <>
          {(["‹", "›"] as const).map((ch, k) => (
            <button
              key={ch}
              type="button"
              aria-label={k ? "Next photo" : "Previous photo"}
              onClick={() => go(k ? 1 : -1)}
              className={cn("absolute top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/80 text-xl opacity-0 transition group-hover:opacity-100", k ? "right-3" : "left-3")}
            >
              {ch}
            </button>
          ))}
          <span className="absolute right-3 bottom-3 rounded-full bg-background/80 px-2.5 py-1 text-xs tabular-nums">
            {i + 1} / {images.length}
          </span>
        </>
      )}
    </div>
  );
}

const rentTone = (d?: number | null) => (d == null ? "text-foreground" : d > 0.03 ? "text-flag" : d < -0.03 ? "text-mint" : "text-foreground");

/** "$200/mo lower than median" (or higher) against the neighborhood median for similar listings. */
function RentDelta({ comp, price }: { comp: NonNullable<FullReport["comp"]>; price: number }) {
  const d = price - comp.median;
  if (Math.abs(comp.diff) <= 0.03) return <span className="rounded-full border border-line px-2 py-0.5 text-xs">at median</span>;
  return d < 0 ? (
    <span className="rounded-full border border-mint/60 px-2 py-0.5 text-xs text-mint" title="Below the median for similar listings">
      {$(-d)}/mo lower than median
    </span>
  ) : (
    <span className="rounded-full border border-flag/60 px-2 py-0.5 text-xs text-flag" title="Above the median for similar listings">
      {$(d)}/mo higher than median
    </span>
  );
}

function RentInfo({ comp, price }: { comp: FullReport["comp"]; price: number }) {
  if (!comp) return null;
  const pct = Math.round(comp.diff * 100);
  const pos = Math.min(100, Math.max(0, ((price - comp.min) / Math.max(1, comp.max - comp.min)) * 100));
  const med = ((comp.median - comp.min) / Math.max(1, comp.max - comp.min)) * 100;
  return (
    <span className="group/info relative inline-flex">
      <button type="button" aria-label="Compare the rent" className="flex size-5 items-center justify-center rounded-full border border-input text-[11px] text-muted-foreground hover:border-foreground hover:text-foreground">
        i
      </button>
      <span className="pointer-events-none absolute top-7 left-1/2 z-20 w-72 -translate-x-1/2 rounded-2xl border border-line bg-popover p-4 text-sm opacity-0 shadow-xl transition group-focus-within/info:opacity-100 group-hover/info:opacity-100">
        <span className="block text-xs text-muted-foreground">
          vs. {comp.count} {comp.near ? "similar-size" : comp.beds === 0 ? "studio" : `${comp.beds}BR`} listings in {comp.area}
        </span>
        <span className="relative mt-7 mb-6 block h-1.5 rounded-full bg-line">
          <span className="absolute -top-5 -translate-x-1/2 text-[11px] whitespace-nowrap text-muted-foreground" style={{ left: `${med}%` }}>
            median {$(comp.median)}
          </span>
          <span className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-muted-foreground" style={{ left: `${med}%` }} />
          <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-popover bg-mint" style={{ left: `${pos}%` }} />
          <span className="absolute top-3 left-0 text-[11px] text-muted-foreground">{$(comp.min)}</span>
          <span className="absolute top-3 right-0 text-[11px] text-muted-foreground">{$(comp.max)}</span>
        </span>
        <span className="block">
          {pct > 3 ? `About ${pct}% above the median. Room to negotiate.` : pct < -25 ? `About ${-pct}% below the median. Unusually cheap: see it in person first.` : pct < -3 ? `About ${-pct}% below the median.` : "Right around the median."}
        </span>
      </span>
    </span>
  );
}

function Tags({ r }: { r: FullReport }) {
  const bad = r.claims.filter((c) => c.verdict !== "supported").map((c) => c.topic);
  const good = r.claims.filter((c) => c.verdict === "supported").map((c) => c.topic);
  const open = r.building.records.filter((x) => x.source === "HPD violation" && x.open);
  if (!open.some((x) => x.severity === "C")) good.push("No hazardous violations");
  else bad.push(`${open.filter((x) => x.severity === "C").length} hazardous open`);
  return (
    <div className="flex flex-wrap gap-1.5">
      {bad.map((t) => (
        <span key={t} className="rounded-full border border-flag/60 px-2.5 py-0.5 text-xs text-flag">
          {t}
        </span>
      ))}
      {good.map((t) => (
        <span key={t} className="rounded-full border border-mint/50 px-2.5 py-0.5 text-xs text-mint">
          {t}
        </span>
      ))}
    </div>
  );
}

function Findings({ claims }: { claims: ClaimResult[] }) {
  const [open, setOpen] = useState<string | null>(null);
  if (!claims.length) return null;
  return (
    <table className="w-full text-left text-sm max-md:block">
      <thead className="text-xs text-muted-foreground max-md:hidden">
        <tr className="border-b border-line">
          <th className="py-2 pr-3 font-normal">Topic</th>
          <th className="py-2 pr-3 font-normal">Listing says</th>
          <th className="py-2 pr-3 font-normal">City record</th>
          <th className="py-2 font-normal">Verdict</th>
        </tr>
      </thead>
      <tbody className="max-md:block">
        {claims.map((c) => (
          <FindingRow key={c.id} c={c} open={open === c.id} onToggle={() => setOpen(open === c.id ? null : c.id)} />
        ))}
      </tbody>
    </table>
  );
}

function FindingRow({ c, open, onToggle }: { c: ClaimResult; open: boolean; onToggle: () => void }) {
  const v = VERDICT[c.verdict];
  return (
    <>
      <tr onClick={onToggle} className="cursor-pointer border-b border-line align-top hover:bg-card max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-3 max-md:gap-y-1 max-md:py-3">
        <td className="py-2.5 pr-3 font-semibold whitespace-nowrap max-md:p-0">{c.topic}</td>
        <td className={cn("max-w-40 py-2.5 pr-3 text-muted-foreground max-md:col-span-2 max-md:row-start-2 max-md:max-w-none max-md:p-0", c.verdict === "undisclosed" && "max-md:hidden")}>
          <span className="line-clamp-2">{c.verdict === "undisclosed" ? "—" : `“${c.claim}”`}</span>
        </td>
        <td className="py-2.5 pr-3 max-md:col-span-2 max-md:row-start-3 max-md:p-0">{c.summary}</td>
        <td className={cn("py-2.5 whitespace-nowrap max-md:col-start-2 max-md:row-start-1 max-md:p-0 max-md:text-right", v.cls)}>{v.label}</td>
      </tr>
      {open && (
        <tr className="border-b border-line max-md:block">
          <td colSpan={4} className="pb-3 max-md:block">
            <p className="py-2 text-[13px] text-muted-foreground">{c.meaning}</p>
            <ul className="flex flex-col text-xs">
              {c.evidence.slice(0, 5).map((e) => (
                <li key={e.id} className="flex flex-wrap gap-x-3 py-1 md:flex-nowrap md:py-0.5">
                  <span className="w-20 shrink-0 tabular-nums text-muted-foreground">{e.date}</span>
                  <span className="w-24 shrink-0 text-muted-foreground">{e.source}</span>
                  <span className="max-md:w-full max-md:order-last md:truncate">
                    {e.floor != null ? `F${e.floor} · ` : ""}
                    {e.text.toLowerCase()}
                  </span>
                  <a href={e.url} target="_blank" rel="noreferrer" className="ml-auto shrink-0 text-mint">
                    source
                  </a>
                </li>
              ))}
              {c.evidence.length > 5 && <li className="text-muted-foreground">and {c.evidence.length - 5} more</li>}
            </ul>
          </td>
        </tr>
      )}
    </>
  );
}

function Ask({ r }: { r: FullReport }) {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  const bad = r.claims.some((c) => c.verdict !== "supported");
  const thin = r.building.records.length < 5;
  const text = r.questions.map((q, i) => `${i + 1}. ${q.text}`).join("\n");
  const say = thin ? "Not much on record here. Ask for the last inspection." : "All good on record!";
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        {r.questions.length > 0 ? (
          <button type="button" onClick={() => setShow((s) => !s)} aria-expanded={show} className="rounded-full bg-foreground px-5 py-3 font-semibold text-background hover:brightness-95">
            {show ? "Hide the questions" : `${r.questions.length} questions to ask before you sign`}
          </button>
        ) : (
          <span className="say px-3 py-1.5 text-base leading-tight">{say}</span>
        )}
        <Pidge pose={bad ? "clipboard" : "wave"} size={64} className="shrink-0" />
      </div>
      {show && (
        <div className="rise flex flex-col gap-2 rounded-2xl border border-line bg-card p-4">
          <ol className="flex flex-col gap-2 text-sm">
            {r.questions.map((q, i) => (
              <li key={i} className="flex gap-3">
                <span className="h-fit shrink-0 rounded-md border border-input px-1.5 text-[10px] font-semibold text-muted-foreground">{q.source}</span>
                {q.text}
              </li>
            ))}
          </ol>
          <div className="flex gap-3 pt-1 text-sm">
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(text);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="text-mint hover:underline"
            >
              {copied ? "Copied" : "Copy all"}
            </button>
            <a
              href={`mailto:?subject=${encodeURIComponent(`Questions about ${r.listing.name}`)}&body=${encodeURIComponent(`Hi,\n\nBefore I sign, a few questions about ${r.listing.name}:\n\n${text}\n\nThanks!`)}`}
              className="text-mint hover:underline"
            >
              Email the broker
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export function ReportPanel({ r, sources, kind, onClose }: { r: FullReport; sources?: Source[]; kind?: "unit" | "building"; onClose: () => void }) {
  const l = r.listing;
  const saved = useSaved().some((s) => s.url === l.url);
  const q = `?url=${encodeURIComponent(l.url)}`;
  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to the map
        </button>
        <SourceTags sources={sources ?? [{ name: "StreetEasy", url: l.url }]} kind={kind} />
      </div>
      <Carousel images={l.images} alt={`Photo of ${l.name}`} />
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-2xl leading-tight md:text-3xl">{l.name}</h2>
          <div className="flex flex-wrap items-center gap-2 text-[15px] text-muted-foreground">
            {l.price ? <b className={cn("font-semibold", rentTone(r.comp?.diff))}>{$(l.price)} / month</b> : "Price on request"}
            {l.price && r.comp ? <RentDelta comp={r.comp} price={l.price} /> : null}
            {l.price && <RentInfo comp={r.comp} price={l.price} />}
            <span>
              {l.floor ? `· ${ordinal(l.floor)} floor` : "· floor not listed"} · {r.building.floors}-story{r.building.yearBuilt ? `, ${r.building.yearBuilt}` : ""}
            </span>
          </div>
        </div>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? "Remove from saved" : "Save this listing"}
          onClick={() => toggleSaved({ url: l.url, name: l.name, score: r.score.score, records: r.building.records.length, savedAt: new Date().toISOString() })}
          className={cn("flex size-10 shrink-0 items-center justify-center rounded-full border", saved ? "border-violet text-violet" : "border-input text-muted-foreground hover:text-foreground")}
        >
          <svg viewBox="0 0 16 16" className="size-4" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <path d="M4 2.5 H12 V14 L8 11 L4 14 Z" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-line bg-card p-4 md:p-5">
        <div className="flex items-center gap-4">
          <span className={cn("flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 font-heading text-2xl tabular-nums", scoreColor(r.score.score))}>{r.score.score}</span>
          <div className="flex flex-col">
            <span className="font-heading text-xl leading-tight md:text-2xl md:leading-none">{r.headline.title}</span>
            <span className="text-sm text-muted-foreground">
              {r.score.grade} building · {r.headline.sub}
            </span>
          </div>
        </div>
        <Tags r={r} />
      </div>

      <Ask r={r} />
      <Findings claims={r.claims} />
      <NextDoor r={r} />
      {!r.claims.length && <p className="text-sm text-muted-foreground">The listing makes no claims we can check, and nothing stands out in {r.building.records.length} city records.</p>}
      <p className="text-xs text-muted-foreground">
        From {r.building.records.length} HPD, 311 and DOB records since {new Date().getFullYear() - 5}.{" "}
        {Object.entries(
          r.building.records.reduce<Record<string, number>>((a, x) => ((a[x.category] = (a[x.category] ?? 0) + 1), a), {}),
        )
          .filter(([k]) => k !== "other")
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([k, n]) => `${CATEGORY_LABEL[k as keyof typeof CATEGORY_LABEL]} ${n}`)
          .join(" · ")}
      </p>
      <div className="flex gap-3">
        <Link href={`/move-in${q}`} className="rounded-full bg-mint px-6 py-3 font-semibold text-background hover:brightness-110">
          I want this one
        </Link>
      </div>
    </div>
  );
}

// Problems that travel between floors: water and mold come down, pests and noise move both ways, heat is shared.
const CREEPS = new Set(["water", "mold", "pests", "noise", "heat"]);

/** Problems on the floors right above and below the listing, the ones most likely to reach it. */
function NextDoor({ r }: { r: FullReport }) {
  const unit = r.listing.floor && r.listing.floor <= r.building.floors ? r.listing.floor : null;
  if (!unit) return null;
  const since = new Date();
  since.setFullYear(since.getFullYear() - 2);
  const near = (f: number) => r.building.records.filter((x) => x.floor === f && CREEPS.has(x.category) && new Date(x.date) >= since);
  const rows = [
    { label: `Above you, ${ordinal(unit + 1)} floor`, recs: unit + 1 <= r.building.floors ? near(unit + 1) : [], note: "Leaks and mold travel down" },
    { label: unit - 1 >= 1 ? `Below you, ${ordinal(unit - 1)} floor` : "", recs: unit - 1 >= 1 ? near(unit - 1) : [], note: "Pests and noise travel up" },
  ].filter((x) => x.label);
  const total = rows.reduce((n, x) => n + x.recs.length, 0);
  return (
    <section aria-label="Next-door floors" className="flex flex-col gap-3 rounded-3xl border border-line p-4 md:p-5">
      <div className="flex flex-col gap-0.5">
        <h3 className="font-heading text-xl leading-tight">Next door to your floor</h3>
        <p className="text-sm text-muted-foreground">
          {total
            ? `Problems on the floors around yours in the last two years. These are the ones that tend to spread.`
            : "Nothing on record in the last two years on the floors right above and below yours."}
        </p>
      </div>
      {total > 0 && (
        <ul className="flex flex-col gap-2 text-sm">
          {rows.map((row) => {
            const cats = new Map<string, number>();
            for (const x of row.recs) cats.set(x.category, (cats.get(x.category) ?? 0) + 1);
            return (
              <li key={row.label} className="flex flex-col gap-1 border-t border-line pt-2 first:border-t-0 first:pt-0">
                <span className="flex items-baseline justify-between gap-3">
                  <b className="font-semibold">{row.label}</b>
                  <span className="text-xs text-muted-foreground">{row.note}</span>
                </span>
                {cats.size ? (
                  <span className="flex flex-wrap gap-1.5">
                    {[...cats.entries()]
                      .sort((a, b) => b[1] - a[1])
                      .map(([k, n]) => (
                        <span key={k} className="rounded-full border border-flag/50 px-2.5 py-0.5 text-xs text-flag">
                          {CATEGORY_LABEL[k as keyof typeof CATEGORY_LABEL]} · {n}
                        </span>
                      ))}
                  </span>
                ) : (
                  <span className="text-muted-foreground">Nothing on record.</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
