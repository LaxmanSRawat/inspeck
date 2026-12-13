"use client";

import { useSyncExternalStore } from "react";
import { applyHeat, currentHeat, HEAT_SCALES, type HeatScale } from "@/lib/theme";
import { cn } from "@/lib/utils";

const sub = (cb: () => void) => (window.addEventListener("heatscale", cb), () => window.removeEventListener("heatscale", cb));

/** Lets us compare complaint colour scales on the 3D building (Warm is the default). */
export function HeatScalePicker() {
  const now = useSyncExternalStore(sub, currentHeat, () => "warm" as HeatScale);
  return (
    <span role="group" aria-label="Colour scale" className="pointer-events-auto ml-1 flex items-center gap-0.5 border-l border-line pl-2">
      {(Object.keys(HEAT_SCALES) as HeatScale[]).map((k) => (
        <button
          key={k}
          type="button"
          aria-pressed={k === now}
          onClick={() => applyHeat(k)}
          className={cn("rounded-full px-2 py-0.5", k === now ? "bg-foreground text-background" : "hover:text-foreground")}
        >
          {HEAT_SCALES[k].label}
        </button>
      ))}
    </span>
  );
}
