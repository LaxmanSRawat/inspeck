"use client";

import { useEffect, useState } from "react";

const nyParts = () => {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { y: g("year"), m: g("month"), d: g("day"), h: g("hour"), min: g("minute") };
};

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
