"use client";

import { useEffect, useState } from "react";
import { useClientValue } from "@/lib/use-theme";

const ROMAN: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const roman = (n: number) => ROMAN.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");
const nyParts = () => {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { y: g("year"), m: g("month"), d: g("day"), h: g("hour"), min: g("minute") };
};

/** Today in New York, in Roman numerals (XII · XII · MMXXVI), as on an engraved plate. */
export function RomanDate({ className }: { className?: string }) {
  const t = useClientValue(() => {
    const { y, m, d } = nyParts();
    return `${roman(d)} · ${roman(m)} · ${roman(y)}`;
  }, null);
  return <span className={className} style={{ minHeight: "1.5em", display: "block" }}>{t ?? " "}</span>;
}

/** Live New York time for the riso footer. */
export function NyClock() {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => {
      const { h, min } = nyParts();
      setT(`${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`);
    };
    tick();
    const i = setInterval(tick, 20_000);
    return () => clearInterval(i);
  }, []);
  return <span><span className="text-flag">{t ?? "--:--"}</span> in New York</span>;
}
