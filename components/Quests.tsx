"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

// S8: block quests with self check-in (stamps kept in the browser).
const KEY = "quest-stamps";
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
  { id: "dining", title: "Eat at a Bilt Dining spot on your block", hint: "Any pin on the map counts." },
  { id: "laundry", title: "Find your laundromat", hint: "Or the basement machines, if you're lucky." },
  { id: "bodega", title: "Learn your bodega cat's name", hint: "Every block has one." },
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
                className={cn(
                  "flex size-11 shrink-0 rotate-[-8deg] items-center justify-center rounded-full border-2 border-dashed text-[10px] font-semibold tracking-wide uppercase transition",
                  on ? "border-solid border-amber bg-amber/10 text-amber" : "border-input text-muted-foreground hover:border-amber",
                )}
              >
                {on ? "Done" : "Stamp"}
              </button>
              <span className="flex flex-col">
                <span className={cn("text-[15px]", on && "text-muted-foreground line-through")}>{q.title}</span>
                <span className="text-xs text-muted-foreground">{q.hint}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
