"use client";

import { useState } from "react";
import { Pidge } from "@/components/brand/Pidge";
import { cn } from "@/lib/utils";
import { BundlePicker } from "./BundlePicker";

type Perk = { title: string; value: string; note: string };
export type Reason = { title: string; body: string };

// The sequential part (got it? → details) lives in one block with Back and Next.
type Step = 0 | 1;

export function MoveInFlow({
  listingUrl,
  listingName,
  sourceName,
  beds,
  perks,
  reasons,
}: {
  listingUrl: string;
  listingName: string;
  sourceName: string;
  beds: number | null;
  perks: Perk[];
  reasons: Reason[];
}) {
  const [step, setStep] = useState<Step>(0);
  const [got, setGot] = useState<boolean | null>(null);
  const [date, setDate] = useState("");
  const [from, setFrom] = useState("");
  const [size, setSize] = useState(beds == null ? "1" : String(Math.min(beds, 3)));
  const [access, setAccess] = useState("elevator");
  const [done, setDone] = useState(false);

  // pre-pick the bundle from the details: anything beyond a studio's worth gets movers
  const preset = ["deep-clean", "renters-ins", "lock-change", ...(Number(size) >= 1 ? ["movers-2br"] : [])];
  const detailsOk = !!date && !!from.trim();

  return (
    <div className="flex flex-col gap-12">
      {/* 1. What this apartment is worth on Bilt (always on the page) */}
      <section className="rise flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-4xl leading-tight md:text-5xl">
            Pay rent with Bilt, <em className="text-mint">get paid back.</em>
          </h1>
          <p className="text-lg text-muted-foreground">Here&apos;s what {listingName} is worth to you as a Bilt member.</p>
        </div>
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {perks.map((p, i) => (
            <li key={p.title} className="rise flex flex-col gap-1 rounded-3xl border border-line bg-card p-5" style={{ animationDelay: `${i * 90}ms` }}>
              <span className="text-[13px] tracking-wide text-muted-foreground uppercase">{p.title}</span>
              <span className="font-heading text-3xl text-violet">{p.value}</span>
              <span className="text-sm text-muted-foreground">{p.note}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 2. Why move in through us */}
      <section className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="font-heading text-3xl leading-tight md:text-4xl">Why move in with us</h2>
            <p className="text-muted-foreground">We already know this building from its city record, so your move is planned around it.</p>
          </div>
          <Pidge pose="box" size={72} className="hidden md:inline-block" />
        </div>
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {reasons.map((r) => (
            <li key={r.title} className="flex flex-col gap-1 rounded-2xl border border-line p-4">
              <span className="font-semibold">{r.title}</span>
              <span className="text-sm text-muted-foreground">{r.body}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Sequential steps in one block */}
      <section aria-label="Plan your move" className="flex flex-col gap-5 rounded-3xl border border-line bg-card p-6">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Step {step + 1} of 2</span>
          <span className="flex gap-1.5" aria-hidden>
            {[0, 1].map((i) => (
              <span key={i} className={cn("h-1.5 w-8 rounded-full", i <= step ? "bg-mint" : "bg-line")} />
            ))}
          </span>
        </div>

        {step === 0 && (
          <div className="flex flex-col gap-4">
            <h2 className="font-heading text-3xl leading-tight">Did you get the apartment?</h2>
            <div className="flex flex-wrap gap-3">
              {[
                [true, "Yes, it's mine"],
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
          <div className="flex flex-col gap-5">
            <h2 className="font-heading text-3xl leading-tight">Congrats! Tell us about the move.</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="text-muted-foreground">Move-in date</span>
                <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="rounded-2xl border border-input bg-background px-4 py-3 text-base outline-none [color-scheme:dark] focus:border-mint" />
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="text-muted-foreground">Moving from</span>
                <input type="text" required placeholder="City or neighborhood" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-2xl border border-input bg-background px-4 py-3 text-base outline-none focus:border-mint" />
              </label>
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
        )}

        <div className="flex items-center justify-between border-t border-line pt-4">
          <button
            type="button"
            onClick={() => setStep(0)}
            disabled={step === 0}
            className="rounded-full border border-input px-5 py-2.5 text-sm hover:border-foreground disabled:opacity-0"
          >
            Back
          </button>
          {step === 0 ? (
            <button
              type="button"
              disabled={got !== true}
              onClick={() => setStep(1)}
              className="rounded-full bg-mint px-6 py-2.5 font-semibold text-background hover:brightness-110 disabled:opacity-40"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              disabled={!detailsOk}
              onClick={() => {
                setDone(true);
                setTimeout(() => document.getElementById("bundle")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
              }}
              className="rounded-full bg-mint px-6 py-2.5 font-semibold text-background hover:brightness-110 disabled:opacity-40"
            >
              {done ? "Update my bundle" : "Build my move-in bundle"}
            </button>
          )}
        </div>
      </section>

      {/* 4. The bundle, once the details are in */}
      {done && (
        <section id="bundle" className="rise flex scroll-mt-24 flex-col gap-5">
          <div className="flex items-end justify-between gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="font-heading text-3xl leading-tight md:text-4xl">Your move-in, sorted.</h2>
              <p className="text-muted-foreground">
                {date ? `Moving in ${new Date(date + "T12:00").toLocaleDateString(undefined, { month: "long", day: "numeric" })}` : "Moving in soon"}
                {from ? ` from ${from}` : ""}. Pick what you need; one checkout with Bilt.
              </p>
            </div>
            <div className="hidden items-end gap-2 md:flex">
              <span className="rounded-2xl rounded-br-sm bg-foreground px-3.5 py-2 font-hand text-lg leading-tight text-background">
                I&apos;ll carry
                <br />
                the light ones.
              </span>
              <Pidge pose="box" size={80} />
            </div>
          </div>
          <BundlePicker
            key={preset.join()}
            listingUrl={listingUrl}
            listingName={listingName}
            preset={preset}
            details={{ moveIn: date, movingFrom: from, size: size === "3" ? "3+ bedrooms" : size === "0" ? "studio" : `${size} bedroom`, access }}
          />
        </section>
      )}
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
