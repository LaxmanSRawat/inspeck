// Visual themes (design/STYLES.md). Colors and fonts per theme live in app/globals.css under
// [data-theme="…"]; this file only names them and gives client code what CSS can't reach (Mapbox).
export const THEMES = [
  { id: "toile", label: "Toile", hint: "Ink on paper" },
  { id: "riso", label: "Riso", hint: "Morning print" },
  { id: "night", label: "Night", hint: "Current look" },
] as const;
export type Theme = (typeof THEMES)[number]["id"];

/** The look everyone sees unless they pick another. Change this (or NEXT_PUBLIC_THEME) to make one the default. */
export const DEFAULT_THEME: Theme = (process.env.NEXT_PUBLIC_THEME as Theme) || "toile";
// The picker was for comparing looks; Toile is chosen, so it is off unless NEXT_PUBLIC_THEME_SWITCHER=on. ?theme= and /themes still work.
export const THEME_SWITCHER = process.env.NEXT_PUBLIC_THEME_SWITCHER === "on";

/**
 * Runs in <head> before paint: ?theme= wins, then the saved choice, then the default.
 * Pages inside an iframe (the /themes comparison) never save, so they don't change your own choice.
 */
export const themeBootScript = `(()=>{try{var ok=${JSON.stringify(THEMES.map((t) => t.id))};var q=new URLSearchParams(location.search).get("theme");var top=window.top===window;var t=ok.indexOf(q)>-1?q:(top&&localStorage.getItem("theme"));if(ok.indexOf(t)<0)t=${JSON.stringify(DEFAULT_THEME)};if(top&&q&&ok.indexOf(q)>-1)localStorage.setItem("theme",q);document.documentElement.dataset.theme=t;}catch(e){}})();`;

export function currentTheme(): Theme {
  if (typeof document === "undefined") return DEFAULT_THEME;
  return (document.documentElement.dataset.theme as Theme) || DEFAULT_THEME;
}

export function setTheme(t: Theme) {
  localStorage.setItem("theme", t);
  const u = new URL(window.location.href);
  u.searchParams.delete("theme");
  window.location.replace(u); // maps and canvases read the theme once, so reload
}

/** Mapbox Standard basemap config for the current theme. */
export function basemap(extra: Record<string, unknown> = {}) {
  const dark = currentTheme() === "night";
  return { basemap: { lightPreset: dark ? "night" : "day", showPointOfInterestLabels: false, theme: "monochrome", ...extra } };
}
export const classicStyle = () => (currentTheme() === "night" ? "mapbox://styles/mapbox/dark-v11" : "mapbox://styles/mapbox/light-v11");

/** A brand token as rgb numbers, read from the live CSS (falls back to black on the server). */
export function tokenRgb(name: string): [number, number, number] {
  if (typeof document === "undefined") return [0, 0, 0];
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const h = v.replace("#", "");
  if (/^[0-9a-f]{6}$/i.test(h)) return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
  return [0, 0, 0];
}

/** Complaint heat, good → warning → bad, in the theme's own verdict colors. */
export function heat(t: number) {
  const a = tokenRgb("--heat-0"), b = tokenRgb("--heat-1"), c = tokenRgb("--heat-2");
  const [x, y, k] = t <= 0.5 ? [a, b, t / 0.5] : [b, c, (t - 0.5) / 0.5];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(",")})`;
}

/** Same scale as heat(), as CSS (safe during server render). */
export function heatCss(t: number) {
  return t <= 0.5
    ? `color-mix(in oklab, var(--heat-0), var(--heat-1) ${Math.round((t / 0.5) * 100)}%)`
    : `color-mix(in oklab, var(--heat-1), var(--heat-2) ${Math.round(((t - 0.5) / 0.5) * 100)}%)`;
}

