"use client";

import { useSyncExternalStore } from "react";
import { MaybeImage } from "@/components/brand/MaybeImage";
import { neighborStamp } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { withBilt } from "@/components/brand/BiltLogo";

// S8: block quests with self check-in (stamps kept in the browser).
const KEY = "quest-stamps";
// Engraved seals for the Toile look (THEME-ASSETS.md T05); the others keep their sticker stamp.
const TOILE_STAMPS: Record<string, string> = { dining: "dining", slice: "first-slice", coffee: "coffee", neighbor: "neighbor" };
const listeners = new Set<() => void>();
const read = () => (typeof localStorage === "undefined" ? "{}" : (localStorage.getItem(KEY) ?? "{}"));
const memo = new Map<string, Record<string, string>>();
const snap = () => {
  const s = read();
  if (!memo.has(s)) memo.set(s, JSON.parse(s));
  return memo.get(s)!;
};
const EMPTY = {};

export const QUESTS = [
  { id: "dining", title: "Eat at a Bilt Dining spot on your block", hint: "Any pin on the map counts.", stamp: "/stamps/stamp-dining.png" },
  { id: "slice", title: "Find your go-to slice", hint: "Every New Yorker has one.", stamp: "/stamps/stamp-first-slice.png" },
  { id: "coffee", title: "Pick your morning coffee spot", hint: "Bodega coffee counts.", stamp: "/stamps/stamp-coffee.png" },
  { id: "laundry", title: "Find your laundromat", hint: "Or the basement machines, if you're lucky.", stamp: "/stamps/stamp-laundromat.png" },
  { id: "park", title: "Sit in the nearest park", hint: "Bring the coffee.", stamp: "/stamps/stamp-park.png" },
  { id: "neighbor", title: "Say hi to a neighbor", hint: "The super counts too.", stamp: "" },
];

export function Quests() {
  const stamps = useSyncExternalStore((cb) => (listeners.add(cb), () => listeners.delete(cb)), snap, () => EMPTY as Record<string, string>);
  const stamp = (id: string) => {
    const next = { ...snap() };
    if (next[id]) delete next[id];
    else next[id] = new Date().toISOString();
    localStorage.setItem(KEY, JSON.stringify(next));
    listeners.forEach((l) => l());
  };
  const done = QUESTS.filter((q) => stamps[q.id]).length;
  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-line bg-card p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-heading text-2xl">Block passport</h2>
        <span className="text-sm text-muted-foreground">
          {done} of {QUESTS.length} stamps
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {QUESTS.map((q) => {
          const on = !!stamps[q.id];
          return (
            <li key={q.id} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => stamp(q.id)}
                aria-pressed={on}
                aria-label={on ? `Undo check-in: ${q.title}` : `Check in: ${q.title}`}
                className="shrink-0 rounded-full transition hover:scale-105"
              >
                {TOILE_STAMPS[q.id] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/stamps/toile-${TOILE_STAMPS[q.id]}.png`} alt="" width={52} height={52} className={cn("toile-art size-13 object-contain transition", !on && "opacity-35 grayscale")} />
                )}
                <MaybeImage
                  src={q.stamp || neighborStamp()}
                  width={52}
                  height={52}
                  className={cn("size-13 object-contain transition", !on && "opacity-35 grayscale", TOILE_STAMPS[q.id] && "toile-alt")}
                  fallback={
                    <span
                      className={cn(
                        "flex size-11 rotate-[-8deg] items-center justify-center rounded-full border-2 border-dashed text-[10px] font-semibold tracking-wide uppercase",
                        on ? "border-solid border-amber bg-amber/10 text-amber" : "border-input text-muted-foreground hover:border-amber",
                      )}
                    >
                      {on ? "Done" : "Stamp"}
                    </span>
                  }
                />
              </button>
              <span className="flex flex-col">
                <span className={cn("text-[15px]", on && "text-muted-foreground line-through")}>{withBilt(q.title)}</span>
                <span className="text-xs text-muted-foreground">{q.hint}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
