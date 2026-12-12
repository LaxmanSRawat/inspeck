import { currentTheme } from "./theme";

/**
 * Riso's page transition (design/STYLES.md): a circle of colour grows from the tap, the change
 * happens under it, then it clears. Other looks (and reduced motion) just run the change.
 */
export function flood(e: { clientX: number; clientY: number } | null, color: string, run: () => void) {
  if (currentTheme() !== "riso" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return run();
  const d = document.createElement("div");
  d.className = "flood-layer";
  d.style.setProperty("--flood", color);
  d.style.setProperty("--fx", `${e?.clientX ?? window.innerWidth / 2}px`);
  d.style.setProperty("--fy", `${e?.clientY ?? window.innerHeight / 2}px`);
  document.body.appendChild(d);
  setTimeout(run, 470);
  setTimeout(() => d.remove(), 950);
}
