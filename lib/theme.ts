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
export const themeBootScript = `(()=>{try{var ok=${JSON.stringify(THEMES.map((t) => t.id))};var q=new URLSearchParams(location.search).get("theme");var top=window.top===window;var t=ok.indexOf(q)>-1?q:(top&&localStorage.getItem("theme"));if(ok.indexOf(t)<0)t=${JSON.stringify(DEFAULT_THEME)};if(top&&q&&ok.indexOf(q)>-1)localStorage.setItem("theme",q);document.documentElement.dataset.theme=t;var mq=new URLSearchParams(location.search).get("mascot");var ms=(mq==="cat"||mq==="bird")?mq:(top&&localStorage.getItem("mascot"));if(ms==="cat"||ms==="bird"){document.documentElement.dataset.mascot=ms;if(top&&mq)localStorage.setItem("mascot",mq);}var hs={warm:["#F2E6CC","#E58A2E","#A3201B"],traffic:["#3F9A5C","#E2B13C","#C7352B"]}[localStorage.getItem("heat-scale")||"warm"];if(hs)hs.forEach(function(c,i){document.documentElement.style.setProperty("--heat-"+i,c)});}catch(e){}})();`;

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
  let h = v.replace("#", "");
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split("").map((c) => c + c).join(""); // browsers may shorten #ffffff to #fff
  if (/^[0-9a-f]{6}$/i.test(h)) return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
  const m = v.match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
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


/**
 * Complaint colour scales to compare (Laxman found the Toile grey-blue-red scale unintuitive).
 * "look" uses the current look's own --heat-* tokens; the others override them on <html>.
 */
export const HEAT_SCALES = {
  warm: { label: "Warm", stops: ["#F2E6CC", "#E58A2E", "#A3201B"] },
  traffic: { label: "Traffic light", stops: ["#3F9A5C", "#E2B13C", "#C7352B"] },
  look: { label: "Ink", stops: null },
} as const;
export type HeatScale = keyof typeof HEAT_SCALES;
export const DEFAULT_HEAT: HeatScale = "warm";

export function currentHeat(): HeatScale {
  if (typeof localStorage === "undefined") return DEFAULT_HEAT;
  const v = localStorage.getItem("heat-scale") as HeatScale | null;
  return v && v in HEAT_SCALES ? v : DEFAULT_HEAT;
}

/** Apply a scale to the page (CSS) and tell the 3D views to repaint. */
export function applyHeat(s: HeatScale = currentHeat()) {
  if (typeof document === "undefined") return;
  const root = document.documentElement.style;
  const stops = HEAT_SCALES[s].stops;
  ["--heat-0", "--heat-1", "--heat-2"].forEach((k, i) => (stops ? root.setProperty(k, stops[i]) : root.removeProperty(k)));
  localStorage.setItem("heat-scale", s);
  window.dispatchEvent(new Event("heatscale"));
}
