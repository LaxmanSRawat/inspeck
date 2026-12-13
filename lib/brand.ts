// Which brand set is showing. Flip this (or set NEXT_PUBLIC_BRAND_SET) to compare the two sets
// from design-assets/ASSETS.md: "bird" = Set D (InsPeck, Pecky the pigeon), "cat" = Set A (Stoop, Bodie the cat).
export type BrandSet = "bird" | "cat";
export const MASCOT_SET: BrandSet = (process.env.NEXT_PUBLIC_BRAND_SET as BrandSet) || "bird";
const SUFFIX: Record<BrandSet, string> = { bird: "d", cat: "a" };

// The two sets differ in two poses: the cat walks where the pigeon flies, the pigeon pecks where the cat gives a thumbs up.
const SWAP: Record<BrandSet, Record<string, string>> = { cat: { flying: "walk", pecking: "thumbsup" }, bird: { walk: "flying", thumbsup: "pecking" } };
// The set can also be picked at runtime (?mascot=cat|bird, saved like the look), so both can be compared on /themes.
export const currentSet = (): BrandSet => {
  if (typeof document === "undefined") return MASCOT_SET;
  const v = document.documentElement.dataset.mascot;
  return v === "cat" || v === "bird" ? v : MASCOT_SET;
};
export const mascotSrc = (pose: string, set = currentSet()) => `/mascot/${set}-${SWAP[set][pose] ?? pose}.png`;
// The app name goes with the brand set (ASSETS.md): Set D is InsPeck (inspect + peck), Set A is Stoop.
export const APP_NAME = MASCOT_SET === "cat" ? "Stoop" : "InsPeck";
export const APP_NAMES: Record<BrandSet, string> = { bird: "InsPeck", cat: "Stoop" };
export const logoSrc = (set = currentSet()) => `/brand/logo-mark-${SUFFIX[set]}.png`;

// Browser tab and home-screen icons are app/icon.png and app/apple-icon.png (Next.js file metadata).
// They're copies of public/brand/icon-512-<d|a>.png and apple-touch-icon-<d|a>.png: copy the other set's
// files over them when switching brands.

export const neighborStamp = (set = currentSet()) => `/stamps/stamp-neighbor-${SUFFIX[set]}.png`;
