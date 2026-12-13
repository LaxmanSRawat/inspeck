"use client";

import { useEffect, useState } from "react";
import { Pidge } from "@/components/brand/Pidge";
import { AppHeader } from "@/components/AppHeader";

const WINDOWS = [58, 98, 138, 178, 218, 258];

/** S2b: "checking the record" loader. Steps tick by on a timer; the page swaps in when data is ready. */
export function CheckingLoader({ title, kicker, lines, bare = false }: { title: string; kicker?: string; lines: string[]; bare?: boolean }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, lines.length - 1)), 1400);
    return () => clearInterval(t);
  }, [lines.length]);

  return (
    <div className={bare ? "flex flex-col" : "flex min-h-dvh flex-col"}>
      {!bare && <AppHeader />}
      <main className={bare ? "flex flex-col items-center gap-10 px-6 py-10" : "grid flex-1 grid-cols-1 items-center gap-12 px-6 py-10 md:grid-cols-2 md:px-16"} aria-busy="true" aria-live="polite">
        <div className={bare ? "relative mx-auto flex size-[280px] items-center justify-center" : "relative mx-auto flex size-[360px] items-center justify-center"}>
          {[0, 1, 2].map((i) => (
            <span key={i} aria-hidden className="loader-ring absolute inset-0 rounded-full border-[1.5px] border-mint" style={{ animationDelay: `${i}s` }} />
          ))}
          <div className="relative h-[280px] w-[190px]">
            <svg viewBox="0 -12 220 340" className="loader-building size-full overflow-visible" fill="none" stroke="var(--loader-ink)" strokeWidth="2" strokeLinejoin="round" aria-hidden>
              <defs>
                {/* engraver's hatching, used by Toile for the façade and the dark windows */}
                <pattern id="loader-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <path d="M0 0 V5" stroke="var(--loader-ink)" strokeWidth="0.9" opacity="0.45" />
                </pattern>
                <pattern id="loader-hatch-dense" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                  <path d="M0 0 V3" stroke="var(--loader-ink)" strokeWidth="1" opacity="0.8" />
                </pattern>
              </defs>
              <path d="M96 40 L98 24 M124 40 L122 24" />
              <rect x="92" y="2" width="36" height="22" rx="3" style={{ fill: "var(--loader-body)" }} />
              <path d="M90 2 L110 -10 L130 2" style={{ fill: "var(--loader-body)" }} />
              <rect x="30" y="40" width="160" height="282" style={{ fill: "var(--loader-body)" }} />
              <path d="M24 40 H196 M24 48 H196" />
              <path d="M34 48 v6 M60 48 v6 M86 48 v6 M112 48 v6 M138 48 v6 M164 48 v6 M186 48 v6" strokeWidth="1.4" />
              {WINDOWS.map((y, r) =>
                [52, 96, 140].map((x, c) => (
                  <rect
                    key={`${x}-${y}`}
                    x={x}
                    y={y}
                    width="28"
                    height="24"
                    rx="2"
                    stroke="var(--loader-window-edge)"
                    strokeWidth="1.2"
                    style={{ fill: r === step % WINDOWS.length ? "var(--loader-lit)" : "var(--loader-window)", animationDelay: `${c * 0.2}s` }}
                    className={r === step % WINDOWS.length ? "window-lit" : undefined}
                  />
                )),
              )}
              {/* fire escape */}
              <g className="loader-escape" strokeWidth="1.4">
                {WINDOWS.slice(1).map((y) => (
                  <path key={y} d={`M136 ${y + 28} H174 M136 ${y + 28} v-6 M174 ${y + 28} v-6 M138 ${y + 22} H172`} />
                ))}
              </g>
              <path d="M30 300 H190" opacity=".5" />
              <rect x="96" y="290" width="28" height="32" style={{ fill: "var(--loader-window)" }} />
              <path d="M84 322 H136" />
            </svg>
            <div aria-hidden className="loader-scan absolute -inset-x-8 h-0.5 bg-mint shadow-[0_0_18px_4px_color-mix(in_oklab,var(--brand-mint)_55%,transparent)]" />
          </div>
          <div className="absolute -bottom-6 -left-10 flex flex-col items-start gap-2">
            <span className="say px-3.5 py-2 text-lg leading-tight">
              Hold on, checking
              <br />
              with the city…
            </span>
            <Pidge pose="look" size={110} />
          </div>
        </div>
        <div className="flex max-w-md flex-col gap-6">
          <div className="flex flex-col gap-2">
            {kicker && <span className="text-[13px] text-muted-foreground">{kicker}</span>}
            <h1 className="font-heading text-4xl leading-[1.05] md:text-5xl">
              {title.split(" ").slice(0, -2).join(" ")} <em className="text-mint">{title.split(" ").slice(-2).join(" ")}</em>
            </h1>
          </div>
          <ol className="flex flex-col">
            {lines.map((l, i) => (
              <li key={l} className="flex items-center gap-3.5 border-b border-line py-3 text-base">
                <span
                  className={
                    i < step
                      ? "flex size-5 items-center justify-center rounded-full bg-mint text-background"
                      : i === step
                        ? "pulse-dot size-2.5 rounded-full bg-mint"
                        : "size-2.5 rounded-full bg-line"
                  }
                  aria-hidden
                >
                  {i < step ? (
                    <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                      <path d="M2.5 6.2 L5 8.5 L9.5 3.5" />
                    </svg>
                  ) : null}
                </span>
                <span className={i <= step ? "text-foreground" : "text-muted-foreground/60"}>{l}</span>
              </li>
            ))}
          </ol>
        </div>
      </main>
    </div>
  );
}
