// Which brand set is showing. Flip this (or set NEXT_PUBLIC_BRAND_SET) to compare the two sets
// from design-assets/ASSETS.md: "bird" = Set D (InsPeck, Pecky the pigeon), "cat" = Set A (Stoop, Bodie the cat).
export type BrandSet = "bird" | "cat";
export const MASCOT_SET: BrandSet = (process.env.NEXT_PUBLIC_BRAND_SET as BrandSet) || "bird";
const SUFFIX: Record<BrandSet, string> = { bird: "d", cat: "a" };

// The two sets differ in two poses: the cat walks where the pigeon flies, the pigeon pecks where the cat gives a thumbs up.
const SWAP: Record<BrandSet, Record<string, string>> = { cat: { flying: "walk", pecking: "thumbsup" }, bird: { walk: "flying", thumbsup: "pecking" } };
export const mascotSrc = (pose: string) => `/mascot/${MASCOT_SET}-${SWAP[MASCOT_SET][pose] ?? pose}.png`;
export const logoSrc = () => `/brand/logo-mark-${SUFFIX[MASCOT_SET]}.png`;
