"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Pidge, type PidgePose } from "@/components/brand/Pidge";
import { flood } from "@/lib/flood";

// The move as a row of riso prints (design/STYLES.md, Riso). Tapping one floods the screen with its ink.
const PRINTS: { title: string; text: string; tag: string; ink: string; pose: PidgePose; href: string; tilt: number; lift: number }[] = [
  { title: "Find a place", text: "A map of listings, each with a score for its building.", tag: "Search", ink: "var(--riso-blue)", pose: "map", href: "/search", tilt: -4, lift: 18 },
  { title: "Check the claims", text: "Every line in the listing, held up to HPD, 311 and DOB.", tag: "Records", ink: "var(--riso-pink)", pose: "look", href: "/check", tilt: 3, lift: 0 },
  { title: "See the building", text: "Complaints floor by floor, with your floor lit up.", tag: "3D", ink: "var(--riso-olive)", pose: "hardhat", href: "/search", tilt: -2, lift: 26 },
  { title: "Move in", text: "Movers and a cleaning bundle, paid through Bilt.", tag: "Bilt", ink: "var(--riso-red)", pose: "box", href: "/search", tilt: 4, lift: 8 },
  { title: "Meet the block", text: "Bilt Dining spots and small quests around your door.", tag: "Block", ink: "var(--riso-yellow)", pose: "pass", href: "/search", tilt: -3, lift: 20 },
];

export function RisoPrints() {
  const router = useRouter();
  const row = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  return (
    <section aria-label="How the move works" className="flex flex-1 flex-col justify-end gap-4 pt-4 pb-4">
      <div
        ref={row}
        onScroll={(e) => {
          const el = e.currentTarget;
          setProgress(el.scrollWidth > el.clientWidth ? el.scrollLeft / (el.scrollWidth - el.clientWidth) : 0);
        }}
        className="flex snap-x scroll-px-6 gap-7 overflow-x-auto px-6 md:scroll-px-10 pt-6 pb-4 [scrollbar-width:none] md:px-10 xl:justify-between"
      >
        {PRINTS.map((p, i) => (
          <a
            key={p.title}
            href={p.href}
            onMouseEnter={() => setProgress(i / (PRINTS.length - 1))}
            onFocus={() => setProgress(i / (PRINTS.length - 1))}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              flood(e, p.ink, () => router.push(p.href));
            }}
            className="group flex w-[clamp(168px,14.5vw,212px)] shrink-0 snap-start flex-col gap-3 outline-none"
            style={{ marginTop: p.lift }}
          >
            <span
              className="riso-print flex aspect-[4/5] items-center justify-center rounded-[3px] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5 group-hover:rotate-0 group-focus-visible:rotate-0 group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-foreground"
              style={{ background: p.ink, rotate: `${p.tilt}deg` }}
            >
              <Pidge pose={p.pose} size={132} className="!animate-none" />
            </span>
            <span className="flex items-baseline gap-2.5 pl-1" style={{ rotate: `${p.tilt / 3}deg` }}>
              <span className="font-[family-name:var(--font-data)] text-[11px] text-flag tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex flex-col gap-1.5">
                <span className="text-lg leading-tight font-bold tracking-[-0.02em]">{p.title}</span>
                <span className="text-sm leading-snug text-muted-foreground">{p.text}</span>
                <span className="riso-tag w-fit rounded-full px-2 py-0.5 text-foreground" style={{ background: `color-mix(in oklab, ${p.ink} 70%, var(--background))` }}>
                  {p.tag}
                </span>
              </span>
            </span>
          </a>
        ))}
      </div>
      <div aria-hidden className="relative mx-6 h-6 md:mx-10">
        <div className="absolute inset-x-0 top-3 h-px bg-foreground/40" />
        {PRINTS.map((p, i) => (
          <span key={p.title} className="absolute top-1.5 h-3 w-px bg-foreground/50" style={{ left: `${(i / (PRINTS.length - 1)) * 100}%` }} />
        ))}
        <span className="absolute top-1 size-4 -translate-x-1/2 rounded-full bg-[var(--riso-red)] transition-[left] duration-300" style={{ left: `${progress * 100}%` }} />
      </div>
    </section>
  );
}
