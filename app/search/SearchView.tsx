"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { AreaMap } from "@/components/AreaMap";
import { ScoreBadge } from "@/components/ScoreBadge";
import type { ScoredListing } from "@/lib/report";
import { cn } from "@/lib/utils";

type Area = { label: string; slug: string; center: [number, number] };

const BEDS = [
  { k: "any", label: "Any size" },
  { k: "0", label: "Studio" },
  { k: "1", label: "1 bed" },
  { k: "2", label: "2 beds" },
  { k: "3", label: "3+ beds" },
];
const BUDGETS = [0, 3000, 4000, 5000, 7500];
const reportHref = (url: string) => `/report?url=${encodeURIComponent(url.split("?")[0])}`;
const fmt = (n: number | null) => (n == null ? "Price on request" : `$${n.toLocaleString()}`);
const ord = (n: number) => `${n}${["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : Math.min(n % 10, 4) % 4] ?? "th"}`;

export function SearchView({ area, areas, listings }: { area: Area; areas: Area[]; listings: ScoredListing[] }) {
  const router = useRouter();
  const [beds, setBeds] = useState("any");
  const [budget, setBudget] = useState(0);
  const [goodOnly, setGoodOnly] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const shown = useMemo(
    () =>
      listings.filter(
        (l) =>
          (beds === "any" || (beds === "3" ? (l.beds ?? 0) >= 3 : l.beds === Number(beds))) &&
          (!budget || (l.price ?? Infinity) <= budget) &&
          (!goodOnly || (l.score ?? 0) >= 55),
      ),
    [listings, beds, budget, goodOnly],
  );
  const onPick = useCallback((url: string) => router.push(reportHref(url)), [router]);
  const flagged = shown.filter((l) => (l.flags ?? 0) > 0).length;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-3 px-6 pt-5 md:px-10">
        <div role="search" className="flex flex-1 flex-wrap items-center gap-x-5 gap-y-2 rounded-3xl border border-input bg-card py-2 pr-2 pl-6 md:rounded-full">
          <label className="flex min-w-36 flex-col">
            <span className="text-[11px] text-muted-foreground">Where</span>
            <select
              value={area.slug}
              onChange={(e) => router.push(`/search?area=${e.target.value}`)}
              className="bg-transparent text-[15px] outline-none"
            >
              {areas.map((a) => (
                <option key={a.slug} value={a.slug} className="bg-card">
                  {a.label}
                </option>
              ))}
            </select>
          </label>
          <span className="hidden h-8 w-px bg-line sm:block" />
          <label className="flex min-w-28 flex-col">
            <span className="text-[11px] text-muted-foreground">Size</span>
            <select value={beds} onChange={(e) => setBeds(e.target.value)} className="bg-transparent text-[15px] outline-none">
              {BEDS.map((b) => (
                <option key={b.k} value={b.k} className="bg-card">
                  {b.label}
                </option>
              ))}
            </select>
          </label>
          <span className="hidden h-8 w-px bg-line sm:block" />
          <label className="flex min-w-28 flex-col">
            <span className="text-[11px] text-muted-foreground">Budget</span>
            <select value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="bg-transparent text-[15px] outline-none">
              {BUDGETS.map((b) => (
                <option key={b} value={b} className="bg-card">
                  {b ? `Up to $${b.toLocaleString()}` : "Any budget"}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setGoodOnly((v) => !v)}
            aria-pressed={goodOnly}
            className={cn(
              "ml-auto rounded-full border px-4 py-2.5 text-sm transition-colors",
              goodOnly ? "border-mint bg-mint text-background" : "border-input text-foreground hover:border-mint",
            )}
          >
            Fair or better buildings
          </button>
        </div>
        <Link href="/check" className="border-b border-input pb-0.5 text-sm text-muted-foreground hover:text-foreground">
          Have a link? Paste it
        </Link>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 px-6 py-5 md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <section aria-label="Listings" className="min-h-0 overflow-y-auto pr-1">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-heading text-[28px] leading-tight">
              {shown.length} listings in {area.label}, <em className="text-mint">fact-checked</em>
            </h1>
            <span className="text-[13px] text-muted-foreground">{flagged} with problems the listing leaves out</span>
          </div>
          <ul className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
            {shown.map((l, i) => (
              <li key={l.url} className="rise" style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}>
                <Link
                  href={reportHref(l.url)}
                  onMouseEnter={() => setActive(l.url)}
                  onMouseLeave={() => setActive(null)}
                  className={cn("group flex flex-col gap-2 rounded-2xl outline-offset-4", active === l.url && "[&_.photo]:border-mint")}
                >
                  <div className="photo relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-card transition-colors">
                    {l.images[0] ? (
                      <Image src={l.images[0]} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    ) : null}
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-background/85 px-2.5 py-1 text-[11px] text-muted-foreground">via StreetEasy</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-[15px] font-semibold">
                      {l.beds === 0 ? "Studio" : l.beds ? `${l.beds}BR` : ""} · {l.street.replace(/ Street$/, " St").replace(/ Avenue$/, " Ave")}
                    </span>
                    <ScoreBadge score={l.score} />
                  </div>
                  <span className="text-[13px] text-muted-foreground">
                    {l.floor ? `${ord(l.floor)} floor` : `Unit ${l.unit ?? "–"}`}
                    {l.openViolations ? ` · ${l.openViolations} open ${l.openViolations === 1 ? "violation" : "violations"}` : " · no open violations"}
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="text-[15px]">
                      <b className="font-semibold">{fmt(l.price)}</b>
                      {l.price ? <span className="text-muted-foreground"> /mo</span> : null}
                    </span>
                    <span className={cn("text-xs", l.flags ? "text-flag" : "text-mint")}>
                      {l.flags == null ? "" : l.flags ? `${l.flags} ${l.flags === 1 ? "claim" : "claims"} flagged` : "Claims check out"}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="py-16 text-center text-muted-foreground">Nothing matches. Try a wider budget or size.</p>}
        </section>
        <section aria-label="Map" className="relative hidden min-h-[420px] overflow-hidden rounded-3xl border border-line lg:block">
          <AreaMap center={area.center} listings={shown} active={active} onHover={setActive} onPick={onPick} />
        </section>
      </div>
    </div>
  );
}
