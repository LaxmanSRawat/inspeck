"use client";

import { useState } from "react";
import { Pidge } from "@/components/brand/Pidge";
import { cn } from "@/lib/utils";
import { BundlePicker } from "./BundlePicker";

type Perk = { title: string; value: string; note: string };
type Step = "perks" | "got" | "notyet" | "details" | "bundle";

export function MoveInFlow({
  listingUrl,
  listingName,
  sourceName,
  beds,
  perks,
}: {
  listingUrl: string;
  listingName: string;
  sourceName: string;
  beds: number | null;
  perks: Perk[];
}) {
  const [step, setStep] = useState<Step>("perks");
  const [date, setDate] = useState("");
  const [from, setFrom] = useState("");
  const [size, setSize] = useState(beds == null ? "1" : String(Math.min(beds, 3)));
  const [stairs, setStairs] = useState("elevator");

  // pre-pick the bundle from the details: anything beyond a studio's worth gets movers
  const preset = ["deep-clean", "renters-ins", "lock-change", ...(Number(size) >= 1 ? ["movers-2br"] : [])];

  return (
    <div className="flex flex-col gap-8">
      {step === "perks" && (
        <section className="rise flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="font-heading text-4xl leading-tight md:text-5xl">
              Pay rent with Bilt, <em className="text-mint">get paid back.</em>
            </h2>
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
          <button type="button" onClick={() => setStep("got")} className="w-fit rounded-full bg-mint px-6 py-3.5 font-semibold text-background hover:brightness-110">
            Next
          </button>
        </section>
      )}

      {step === "got" && (
        <section className="rise flex flex-col items-start gap-5">
          <h2 className="font-heading text-4xl leading-tight">Did you get the apartment?</h2>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setStep("details")} className="rounded-full bg-mint px-6 py-3.5 font-semibold text-background hover:brightness-110">
              Yes, it&apos;s mine
            </button>
            <button type="button" onClick={() => setStep("notyet")} className="rounded-full border border-input px-6 py-3.5 hover:border-foreground">
              Not yet
            </button>
          </div>
        </section>
      )}

      {step === "notyet" && (
        <section className="rise flex max-w-xl flex-col items-start gap-4">
          <h2 className="font-heading text-4xl leading-tight">Lock it in first.</h2>
          <p className="text-lg text-muted-foreground">
            Apply through the listing and bring the broker questions from your report. Come back here once you have the keys, and we&apos;ll handle the move.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={listingUrl} target="_blank" rel="noreferrer" className="rounded-full bg-mint px-6 py-3.5 font-semibold text-background hover:brightness-110">
              Apply on {sourceName} ↗
            </a>
            <button type="button" onClick={() => setStep("got")} className="rounded-full border border-input px-6 py-3.5 hover:border-foreground">
              Back
            </button>
          </div>
        </section>
      )}

      {step === "details" && (
        <form
          className="rise flex max-w-2xl flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            setStep("bundle");
          }}
        >
          <h2 className="font-heading text-4xl leading-tight">Congrats! Tell us about the move.</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-muted-foreground">Move-in date</span>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="rounded-2xl border border-input bg-card px-4 py-3 text-base outline-none [color-scheme:dark] focus:border-mint" />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-muted-foreground">Moving from</span>
              <input type="text" required placeholder="City or neighborhood" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-2xl border border-input bg-card px-4 py-3 text-base outline-none focus:border-mint" />
            </label>
          </div>
          <fieldset className="flex flex-col gap-2 text-sm">
            <legend className="mb-1.5 text-muted-foreground">How much are you moving?</legend>
            <div className="flex flex-wrap gap-2">
              {[
                ["0", "A studio's worth"],
                ["1", "One bedroom"],
                ["2", "Two bedrooms"],
                ["3", "Three or more"],
              ].map(([v, t]) => (
                <button key={v} type="button" onClick={() => setSize(v)} aria-pressed={size === v} className={cn("rounded-full border px-4 py-2", size === v ? "border-mint bg-mint text-background" : "border-input")}>
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="flex flex-col gap-2 text-sm">
            <legend className="mb-1.5 text-muted-foreground">Building access</legend>
            <div className="flex flex-wrap gap-2">
              {[
                ["elevator", "Elevator"],
                ["walkup", "Walk-up"],
              ].map(([v, t]) => (
                <button key={v} type="button" onClick={() => setStairs(v)} aria-pressed={stairs === v} className={cn("rounded-full border px-4 py-2", stairs === v ? "border-mint bg-mint text-background" : "border-input")}>
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
          <button type="submit" className="w-fit rounded-full bg-mint px-6 py-3.5 font-semibold text-background hover:brightness-110">
            Build my move-in bundle
          </button>
        </form>
      )}

      {step === "bundle" && (
        <section className="rise flex flex-col gap-5">
          <div className="flex items-end justify-between gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="font-heading text-4xl leading-tight">Your move-in, sorted.</h2>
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
            listingUrl={listingUrl}
            listingName={listingName}
            preset={preset}
            details={{ moveIn: date, movingFrom: from, size: size === "3" ? "3+ bedrooms" : size === "0" ? "studio" : `${size} bedroom`, access: stairs }}
          />
        </section>
      )}
    </div>
  );
}
