"use client";

import { toggleSaved, useSaved, type Saved } from "@/lib/saved";
import { cn } from "@/lib/utils";

export function SaveButton({ item }: { item: Omit<Saved, "savedAt"> }) {
  const saved = useSaved().some((s) => s.url === item.url);
  return (
    <button
      type="button"
      onClick={() => toggleSaved({ ...item, savedAt: new Date().toISOString() })}
      className={cn("flex items-center gap-2 rounded-full border px-6 py-3.5", saved ? "border-violet text-violet" : "border-input hover:border-foreground")}
      aria-pressed={saved}
    >
      <svg viewBox="0 0 16 16" className="size-4" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M4 2.5 H12 V14 L8 11 L4 14 Z" strokeLinejoin="round" />
      </svg>
      {saved ? "Saved" : "Save building"}
    </button>
  );
}
