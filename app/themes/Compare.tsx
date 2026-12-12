"use client";

import { useEffect, useRef, useState } from "react";
import { setTheme, THEMES } from "@/lib/theme";
import { useTheme } from "@/lib/use-theme";
import { cn } from "@/lib/utils";

const PAGES = [
  { path: "/", label: "Home" },
  { path: "/search", label: "Search" },
  { path: "/check", label: "Paste a link" },
  { path: "/move-in", label: "Move in" },
  { path: "/pass", label: "Block Pass" },
];
const W = 1440, H = 900;

/** The three looks side by side, each a live page at desktop size, scaled to fit. */
export function Compare() {
  const [page, setPage] = useState(PAGES[0].path);
  const mine = useTheme();
  const [scale, setScale] = useState(0.3);
  const cell = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = cell.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <main className="flex min-h-dvh flex-col gap-6 px-6 py-6 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl">Compare the looks</h1>
          <p className="text-muted-foreground">Live pages, side by side. Pick one to use it everywhere on this device.</p>
        </div>
        <div role="tablist" aria-label="Page" className="flex flex-wrap gap-1 rounded-full border border-line p-1 text-sm">
          {PAGES.map((p) => (
            <button key={p.path} role="tab" aria-selected={p.path === page} type="button" onClick={() => setPage(p.path)} className={cn("rounded-full px-3.5 py-1.5", p.path === page ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {THEMES.map((t, i) => (
          <section key={t.id} aria-label={t.label} className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-semibold">
                {t.label} <span className="font-normal text-muted-foreground">· {t.hint}</span>
              </h2>
              {mine === t.id ? (
                <span className="text-sm text-muted-foreground">Your look</span>
              ) : (
                <button type="button" onClick={() => setTheme(t.id)} className="text-sm underline underline-offset-4 hover:text-mint">
                  Use this look
                </button>
              )}
            </div>
            <div ref={i === 0 ? cell : undefined} className="relative overflow-hidden rounded-lg border border-line" style={{ height: H * scale }}>
              <iframe
                key={page + t.id}
                title={`${t.label}: ${page}`}
                src={`${page}?theme=${t.id}`}
                className="absolute top-0 left-0 origin-top-left border-0"
                style={{ width: W, height: H, transform: `scale(${scale})` }}
              />
            </div>
            <a href={`${page}?theme=${t.id}`} target="_blank" rel="noreferrer" className="w-fit text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
              Open full size
            </a>
          </section>
        ))}
      </div>
    </main>
  );
}
