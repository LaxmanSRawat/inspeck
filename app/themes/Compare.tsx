"use client";

import { useEffect, useRef, useState } from "react";
import { APP_NAMES, currentSet, type BrandSet } from "@/lib/brand";
import { setTheme, THEMES } from "@/lib/theme";
import { useClientValue, useTheme } from "@/lib/use-theme";
import { cn } from "@/lib/utils";

const PAGES = [
  { path: "/", label: "Home" },
  { path: "/search", label: "Search" },
  { path: "/check", label: "Paste a link" },
  { path: "/move-in", label: "Move in" },
  { path: "/pass", label: "Block Pass" },
];
const MASCOTS: { id: BrandSet; label: string; hint: string }[] = [
  { id: "bird", label: `${APP_NAMES.bird}`, hint: "Pecky the pigeon" },
  { id: "cat", label: `${APP_NAMES.cat}`, hint: "Bodie the cat" },
];
const W = 1440, H = 900;

function setMascot(m: BrandSet) {
  localStorage.setItem("mascot", m);
  window.location.reload();
}

/** Live pages side by side at desktop size, scaled to fit: the three looks, or the two mascot sets. */
export function Compare() {
  const [mode, setMode] = useState<"looks" | "mascots">("looks");
  const [page, setPage] = useState(PAGES[0].path);
  const mine = useTheme();
  const myMascot = useClientValue<BrandSet | null>(currentSet, null);
  const [scale, setScale] = useState(0.3);
  const cell = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = cell.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode]);

  const frames =
    mode === "looks"
      ? THEMES.map((t) => ({ key: t.id, label: t.label, hint: t.hint, query: `theme=${t.id}`, mine: mine === t.id, use: () => setTheme(t.id) }))
      : MASCOTS.map((m) => ({ key: m.id, label: m.label, hint: m.hint, query: `theme=${mine ?? "toile"}&mascot=${m.id}`, mine: myMascot === m.id, use: () => setMascot(m.id) }));

  return (
    <main className="flex min-h-dvh flex-col gap-6 px-6 py-6 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-4xl">Compare {mode === "looks" ? "the looks" : "the mascots"}</h1>
          <p className="text-muted-foreground">Live pages, side by side. Pick one to use it everywhere on this device.</p>
          <div role="tablist" aria-label="Compare" className="flex w-fit gap-1 rounded-full border border-line p-1 text-sm">
            {(["looks", "mascots"] as const).map((m) => (
              <button key={m} role="tab" aria-selected={m === mode} type="button" onClick={() => setMode(m)} className={cn("rounded-full px-3.5 py-1.5", m === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
                {m === "looks" ? "Looks" : "Mascots"}
              </button>
            ))}
          </div>
        </div>
        <div role="tablist" aria-label="Page" className="flex flex-wrap gap-1 rounded-full border border-line p-1 text-sm">
          {PAGES.map((p) => (
            <button key={p.path} role="tab" aria-selected={p.path === page} type="button" onClick={() => setPage(p.path)} className={cn("rounded-full px-3.5 py-1.5", p.path === page ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div className={cn("grid gap-6", mode === "looks" ? "lg:grid-cols-3" : "lg:grid-cols-2")}>
        {frames.map((f, i) => (
          <section key={f.key} aria-label={f.label} className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-semibold">
                {f.label} <span className="font-normal text-muted-foreground">· {f.hint}</span>
              </h2>
              {f.mine ? (
                <span className="text-sm text-muted-foreground">Yours</span>
              ) : (
                <button type="button" onClick={f.use} className="text-sm underline underline-offset-4 hover:text-mint">
                  Use this one
                </button>
              )}
            </div>
            <div ref={i === 0 ? cell : undefined} className="relative overflow-hidden rounded-lg border border-line" style={{ height: H * scale }}>
              <iframe
                key={page + f.query}
                title={`${f.label}: ${page}`}
                src={`${page}?${f.query}`}
                className="absolute top-0 left-0 origin-top-left border-0"
                style={{ width: W, height: H, transform: `scale(${scale})` }}
              />
            </div>
            <a href={`${page}?${f.query}`} target="_blank" rel="noreferrer" className="w-fit text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
              Open full size
            </a>
          </section>
        ))}
      </div>
    </main>
  );
}
