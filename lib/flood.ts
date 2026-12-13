import { currentTheme } from "./theme";

/**
 * The page transition from the Riso reference (design/STYLES.md): a circle of colour grows from the tap, the change
 * happens under it, then it clears. Toile uses it as a cobalt ink wash; Night (and reduced motion) just runs the change.
 */
export function flood(e: { clientX: number; clientY: number } | null, color: string, run: () => void) {
  const t = currentTheme();
  if (t === "night" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return run();
  if (t === "toile") color = "var(--brand-mint)"; // one ink: the wash is always cobalt
  const d = document.createElement("div");
  d.className = "flood-layer";
  d.style.setProperty("--flood", color);
  d.style.setProperty("--fx", `${e?.clientX ?? window.innerWidth / 2}px`);
  d.style.setProperty("--fy", `${e?.clientY ?? window.innerHeight / 2}px`);
  document.body.appendChild(d);
  setTimeout(run, 470);
  setTimeout(() => d.remove(), 950);
}
