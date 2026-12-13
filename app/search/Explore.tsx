"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckingLoader } from "@/components/CheckingLoader";
import { ExploreMap, type Focus } from "@/components/explore/ExploreMap";
import { PinCard } from "@/components/explore/PinCard";
import { ReportPanel } from "@/components/explore/ReportPanel";
import { MaybeImage } from "@/components/brand/MaybeImage";
import { FieldSelect } from "@/components/FieldSelect";
import type { FullReport } from "@/lib/explore-types";
import type { ScoredListing } from "@/lib/report";
import { cn } from "@/lib/utils";
import { flood } from "@/lib/flood";

const inkFor = (s: number | null) => (s == null ? "var(--riso-pink)" : s >= 75 ? "var(--riso-blue)" : s >= 55 ? "var(--riso-yellow)" : "var(--riso-red)");

type Area = { label: string; slug: string; center: [number, number] };

const BEDS = [
  { value: "any", label: "Any size" },
  { value: "0", label: "Studio" },
  { value: "1", label: "1 bed" },
  { value: "2", label: "2 beds" },
  { value: "3", label: "3+ beds" },
];
const BUDGETS = [0, 3000, 4000, 5000, 7500].map((b) => ({ value: String(b), label: b ? `Up to $${b.toLocaleString()}` : "Any budget" }));
const LINES = ["Reading the listing", "Finding the building in city records", "HPD violations and complaints", "311 calls from the building", "DOB permits and complaints", "Checking each claim"];

export function Explore({ area, areas, listings, initialUrl }: { area: Area; areas: Area[]; listings: ScoredListing[]; initialUrl: string | null }) {
  const router = useRouter();
  const [beds, setBeds] = useState("any");
  const [budget, setBudget] = useState("0");
  const [goodOnly, setGoodOnly] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [openUrl, setOpenUrl] = useState<string | null>(initialUrl);
  const [result, setResult] = useState<{ url: string; report?: FullReport; error?: string } | null>(null);

  const shown = useMemo(
    () =>
      listings.filter(
        (l) =>
          (beds === "any" || (beds === "3" ? (l.beds ?? 0) >= 3 : l.beds === Number(beds))) &&
          (budget === "0" || (l.price ?? Infinity) <= Number(budget)) &&
          (!goodOnly || (l.score ?? 0) >= 55),
      ),
    [listings, beds, budget, goodOnly],
  );
  const pickedListing = listings.find((l) => l.url === picked) ?? null;
  const openListing = listings.find((l) => l.url.split("?")[0] === openUrl) ?? null;
  const report = result?.url === openUrl ? result.report : undefined;
  const error = result?.url === openUrl ? result.error : undefined;

  // load the report for the open listing; keep the URL shareable
  useEffect(() => {
    if (!openUrl) return;
    let live = true;
    fetch(`/api/report?url=${encodeURIComponent(openUrl)}`)
      .then((r) => r.json())
      .then((j) => live && setResult(j.error ? { url: openUrl, error: j.error } : { url: openUrl, report: j }))
      .catch((e) => live && setResult({ url: openUrl, error: String(e) }));
    const u = new URL(window.location.href);
    u.searchParams.set("url", openUrl);
    window.history.replaceState(null, "", u);
    return () => {
      live = false;
    };
  }, [openUrl]);

  const close = useCallback(() => {
    setOpenUrl(null);
    const u = new URL(window.location.href);
    u.searchParams.delete("url");
    window.history.replaceState(null, "", u);
  }, []);
  const onPick = useCallback((url: string) => setPicked(url), []);

  const focus: Focus | null = useMemo(() => {
    if (!openUrl) return null;
    if (!report)
      return openListing ? { url: openListing.url, lng: openListing.lng, lat: openListing.lat, footprint: null, floors: [], heightFt: null, unitFloor: null, records: [] } : null;
    return {
      url: openListing?.url ?? report.listing.url,
      lng: report.place.lng,
      lat: report.place.lat,
      footprint: report.building.footprint,
      floors: report.floors,
      heightFt: report.building.heightFt,
      unitFloor: report.listing.floor && report.listing.floor <= report.building.floors ? report.listing.floor : null,
      records: report.building.records,
    };
  }, [openUrl, report, openListing]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {!openUrl && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 pt-3 pb-3 md:px-10 md:pt-4">
          <div role="search" className="grid w-full grid-cols-3 items-center gap-x-3 gap-y-2 rounded-3xl border border-input bg-card px-4 py-2 md:flex md:w-auto md:flex-1 md:flex-wrap md:gap-x-6 md:rounded-full md:py-2 md:pr-2 md:pl-6">
            <FieldSelect label="Where" value={area.slug} options={areas.map((a) => ({ value: a.slug, label: a.label }))} onChange={(v) => router.push(`/search?area=${v}`)} />
            <span className="hidden h-8 w-px bg-line md:block" />
            <FieldSelect label="Size" value={beds} options={BEDS} onChange={setBeds} />
            <span className="hidden h-8 w-px bg-line md:block" />
            <FieldSelect label="Budget" value={budget} options={BUDGETS} onChange={setBudget} />
            <button
              type="button"
              onClick={() => setGoodOnly((v) => !v)}
              aria-pressed={goodOnly}
              className={cn("col-span-3 rounded-full border px-4 py-2.5 text-sm transition-colors md:ml-auto", goodOnly ? "border-mint bg-mint text-background" : "border-input hover:border-mint")}
            >
              Fair or better buildings
            </button>
          </div>
          <a href="/check" className="ml-auto border-b border-input pb-0.5 text-sm text-muted-foreground hover:text-foreground md:ml-0">
            Have a link? Paste it
          </a>
        </div>
      )}

      <div className={cn("flex min-h-0 flex-1 flex-col md:flex-row", !openUrl && "px-4 pb-4 md:px-10 md:pb-6")}>
        <section
          aria-label="Map"
          className={cn("relative overflow-hidden border-line transition-[width] duration-700 ease-out", openUrl ? "h-[42vh] w-full shrink-0 border-b md:h-auto md:w-1/2 md:border-r md:border-b-0" : "min-h-[420px] w-full flex-1 rounded-3xl border")}
        >
          <ExploreMap center={area.center} listings={shown} active={hover ?? picked} focus={focus} onPick={onPick} onHoverPin={setHover} />
          {!openUrl && (
            <div className="pointer-events-none absolute top-3 right-3 left-3 flex items-center gap-3 rounded-2xl bg-background/85 p-2.5 pr-4 backdrop-blur md:top-4 md:right-auto md:left-4">
              <MaybeImage src={`/illustrations/neighborhood-${area.slug}.webp`} width={96} height={64} className="hidden h-16 w-24 rounded-xl object-cover sm:block" />
              <div>
              <h1 className="font-heading text-lg leading-tight md:text-2xl">
                {shown.length} listings in {area.label}, <em className="text-mint">fact-checked</em>
              </h1>
              <p className="text-xs text-muted-foreground">{shown.filter((l) => (l.flags ?? 0) > 0).length} with problems the listing leaves out · tap a price</p>
              </div>
            </div>
          )}
          {!openUrl && pickedListing && (
            <PinCard
              l={pickedListing}
              onClose={() => setPicked(null)}
              onOpen={(e) =>
                flood(e, inkFor(pickedListing.score), () => {
                  setOpenUrl(pickedListing.url.split("?")[0]);
                  setPicked(null);
                })
              }
            />
          )}
        </section>
        {openUrl && (
          <aside aria-label="Listing report" className="w-full md:min-h-0 md:w-1/2 md:overflow-y-auto">
            {report ? (
              <ReportPanel r={report} sources={openListing?.sources} kind={openListing?.kind} onClose={close} />
            ) : error ? (
              <div className="flex flex-col items-start gap-3 p-8">
                <p className="font-heading text-2xl">I couldn&apos;t read that listing.</p>
                <p className="text-muted-foreground">{error}</p>
                <button type="button" onClick={close} className="rounded-full border border-input px-5 py-2.5">
                  Back to the map
                </button>
              </div>
            ) : (
              <CheckingLoader bare title="Reading the building's public record" kicker={openListing?.name} lines={LINES} />
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
