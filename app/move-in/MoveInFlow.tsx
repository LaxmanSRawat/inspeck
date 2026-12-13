"use client";

import { useState } from "react";
import { MaybeImage } from "@/components/brand/MaybeImage";
import { Coin3D } from "@/components/brand/Coin3D";
import { Pidge } from "@/components/brand/Pidge";
import { cn } from "@/lib/utils";
import { BUNDLE } from "@/lib/movein";
import { BundleGrid, CheckoutPanel } from "./BundlePicker";
import { LocationInput, milesBetween, type Place } from "./LocationInput";
import { Bilt, withBilt } from "@/components/brand/BiltLogo";

type Perk = { title: string; value: string; note: string };
export type Reason = { title: string; body: string };

// The sequential part (got it? → details) lives in one block with Back and Next.
type Step = 0 | 1 | 2;
const STEPS = ["Got it?", "Your bundle", "Move details"];

export function MoveInFlow({
  listingUrl,
  listingName,
  sourceName,
  beds,
  perks,
  reasons,
  home,
  why,
}: {
  listingUrl: string;
  listingName: string;
  sourceName: string;
  beds: number | null;
  perks: Perk[];
  reasons: Reason[];
  home: { lat: number; lng: number };
  why: Record<string, string>;
}) {
  const [step, setStep] = useState<Step>(0);
  const [got, setGot] = useState<boolean | null>(null);
  const [date, setDate] = useState("");
  const [from, setFrom] = useState<Place | null>(null);
  const [size, setSize] = useState(beds == null ? "1" : String(Math.min(beds, 3)));
  const [access, setAccess] = useState("elevator");
  const [picked, setPicked] = useState(() => new Set(BUNDLE.filter((b) => b.preset).map((b) => b.sku)));
  const toggle = (sku: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(sku)) n.delete(sku);
      else n.add(sku);
      return n;
    });
  const miles = from ? Math.round(milesBetween(from, home)) : null;
  const detailsOk = !!date && !!from;

  return (
    <div className="flex flex-col gap-12">
      {/* 1. What this apartment is worth on Bilt (always on the page) */}
      <section className="rise flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-4xl leading-tight md:text-5xl">
            Pay rent with <Bilt />, <em className="text-mint">get paid back.</em>
          </h1>
          <p className="text-lg text-muted-foreground">Here&apos;s what {listingName} is worth to you as a <Bilt /> member.</p>
        </div>
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {perks.map((p, i) => (
            <li key={p.title} className="rise flex flex-col gap-1 rounded-3xl border border-line bg-card p-5" style={{ animationDelay: `${i * 90}ms` }}>
              <span className="flex items-start justify-between gap-3">
                <span className="text-[13px] tracking-wide text-muted-foreground uppercase">{p.title}</span>
                <Coin3D glyph={(["dollar", "star", "dining"] as const)[i] ?? "dollar"} size={52} />
              </span>
              <span className="font-heading text-3xl text-violet">{withBilt(p.value)}</span>
              <span className="text-sm text-muted-foreground">{withBilt(p.note)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 2. Why move in through us: the reasons on the left, the moving-day picture on the right. On phones the
          picture becomes the section's background, zoomed toward the van and the house, under a paper wash. */}
      <section className="relative isolate overflow-hidden rounded-3xl border border-line p-4 md:p-6 lg:min-h-[560px] lg:p-8">
        <div className="flex flex-col gap-5 lg:max-w-[46%]">
          <div className="flex items-end justify-between gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-3xl leading-tight md:text-4xl">Why move in with us</h2>
              <p className="text-muted-foreground">We already know this building from its city record, so your move is planned around it.</p>
            </div>
            <Pidge pose="box" size={72} className="hidden md:inline-block" />
          </div>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {reasons.map((r) => (
              <li key={r.title} className="flex flex-col gap-1 rounded-2xl border border-line bg-background/85 p-4 backdrop-blur-[2px]">
                <span className="font-semibold">{withBilt(r.title)}</span>
                <span className="text-sm text-muted-foreground">{withBilt(r.body)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
          <MaybeImage src="/illustrations/illus-move-in.webp" alt="" width={1600} height={600} className="size-full origin-bottom-right scale-[1.35] object-cover object-[right_bottom] lg:scale-100" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/55 to-background/25 lg:bg-gradient-to-r lg:from-background/70 lg:via-background/20 lg:to-transparent" />
        </div>
      </section>

      {/* 3. Sequential steps in one block: got it → bundle → move details + checkout */}
      <section aria-label="Plan your move" className="flex flex-col gap-5 rounded-3xl border border-line bg-card p-6">
        <ol className="flex flex-wrap items-center gap-2 text-sm" aria-label="Steps">
          {STEPS.map((t, i) => (
            <li key={t} className={cn("flex items-center gap-2", i === step ? "text-foreground" : "text-muted-foreground")}>
              <span className={cn("flex size-6 items-center justify-center rounded-full border text-xs", i < step ? "border-mint bg-mint text-background" : i === step ? "border-mint text-mint" : "border-line")}>{i + 1}</span>
              {t}
              {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-line" aria-hidden />}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="flex flex-col gap-4">
            <h2 className="font-heading text-3xl leading-tight">Did you get the apartment?</h2>
            <div className="flex flex-wrap gap-3">
              {[
                [true, "Yes, I am renting it"],
                [false, "Not yet"],
              ].map(([v, t]) => (
                <button
                  key={String(v)}
                  type="button"
                  aria-pressed={got === v}
                  onClick={() => setGot(v as boolean)}
                  className={cn("rounded-full border px-6 py-3", got === v ? "border-mint bg-mint font-semibold text-background" : "border-input hover:border-foreground")}
                >
                  {t as string}
                </button>
              ))}
            </div>
            {got === false && (
              <div className="rise flex flex-col items-start gap-3 rounded-2xl border border-line p-4">
                <p className="text-muted-foreground">
                  Lock it in first: apply through the listing, and bring the broker questions from your report. Come back once you have the keys.
                </p>
                <a href={listingUrl} target="_blank" rel="noreferrer" className="rounded-full border border-mint px-5 py-2.5 text-sm text-mint hover:bg-mint hover:text-background">
                  Apply on {sourceName} ↗
                </a>
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="font-heading text-3xl leading-tight">Congrats! What do you need for the move?</h2>
              <p className="text-sm text-muted-foreground">Picked for this building&apos;s record; tap to add or remove. Points shown are estimates.</p>
            </div>
            <BundleGrid picked={picked} onToggle={toggle} why={why} />
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex flex-col gap-5">
              <h2 className="font-heading text-3xl leading-tight">When and from where?</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="text-muted-foreground">Move-in date</span>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().slice(0, 10)}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="rounded-2xl border border-input bg-background px-4 py-3 text-base outline-none focus:border-mint [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-80"
                  />
                </label>
                <div className="flex flex-col gap-1.5 text-sm">
                  <span className="text-muted-foreground">Moving from</span>
                  <LocationInput value={from} onChange={setFrom} />
                  {miles != null && (
                    <span className="text-xs text-muted-foreground">
                      {miles < 50 ? `About ${miles} miles away: a local move.` : `About ${miles.toLocaleString()} miles away: a long-distance move, and the movers will know that up front.`}
                    </span>
                  )}
                </div>
              </div>
              <Choice
                label="How much are you moving?"
                value={size}
                onChange={setSize}
                options={[
                  ["0", "A studio's worth"],
                  ["1", "One bedroom"],
                  ["2", "Two bedrooms"],
                  ["3", "Three or more"],
                ]}
              />
              <Choice
                label="Building access"
                value={access}
                onChange={setAccess}
                options={[
                  ["elevator", "Elevator"],
                  ["walkup", "Walk-up"],
                ]}
              />
            </div>
            {detailsOk ? (
              <CheckoutPanel
                picked={picked}
                listingUrl={listingUrl}
                listingName={listingName}
                details={{
                  moveIn: date,
                  movingFrom: from!.full,
                  distanceMiles: String(miles),
                  size: size === "3" ? "3+ bedrooms" : size === "0" ? "studio" : `${size} bedroom`,
                  access,
                }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted-foreground">
                <Pidge pose="box" size={64} />
                Add your move-in date and where you&apos;re moving from, and your checkout appears here.
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-line pt-4">
          <button
            type="button"
            onClick={() => setStep((s) => (s > 0 ? ((s - 1) as Step) : s))}
            disabled={step === 0}
            className="rounded-full border border-input px-5 py-2.5 text-sm hover:border-foreground disabled:opacity-0"
          >
            Back
          </button>
          {step < 2 && (
            <button
              type="button"
              disabled={(step === 0 && got !== true) || (step === 1 && picked.size === 0)}
              onClick={() => setStep((s) => (s + 1) as Step)}
              className="rounded-full bg-mint px-6 py-2.5 font-semibold text-background hover:brightness-110 disabled:opacity-40"
            >
              Next
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function Choice({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <fieldset className="flex flex-col gap-2 text-sm">
      <legend className="mb-1.5 text-muted-foreground">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, t]) => (
          <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={value === v} className={cn("rounded-full border px-4 py-2", value === v ? "border-mint bg-mint text-background" : "border-input")}>
            {t}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
