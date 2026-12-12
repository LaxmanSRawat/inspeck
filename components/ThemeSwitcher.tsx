"use client";

import { setTheme, THEMES } from "@/lib/theme";
import { useClientValue, useTheme } from "@/lib/use-theme";
import { cn } from "@/lib/utils";

/** Pick a look while we compare them (design/STYLES.md). Hidden inside the /themes frames. Turn off with NEXT_PUBLIC_THEME_SWITCHER=off. */
export function ThemeSwitcher() {
  const t = useTheme();
  const framed = useClientValue(() => window.top !== window, true);
  if (framed || !t) return null;
  return (
    <div role="group" aria-label="Look" className="theme-switcher fixed right-4 bottom-4 z-50 flex items-center gap-1 rounded-full border border-line bg-background/95 p-1 text-xs shadow-[0_6px_20px_-8px_rgb(0_0_0/0.35)]">
      {THEMES.map((x) => (
        <button
          key={x.id}
          type="button"
          title={x.hint}
          aria-pressed={x.id === t}
          onClick={() => x.id !== t && setTheme(x.id)}
          className={cn("rounded-full px-3 py-1.5 transition-colors", x.id === t ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}
        >
          {x.label}
        </button>
      ))}
      <a href="/themes" className="rounded-full px-3 py-1.5 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        Compare
      </a>
    </div>
  );
}
