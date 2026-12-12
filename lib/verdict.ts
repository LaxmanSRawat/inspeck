import type { ClaimResult } from "@/lib/claims";
import type { Category } from "@/lib/opendata/building";

const ASK: Record<string, string> = {
  heat: "Ask about the heat before you sign.",
  quiet: "Ask how loud it really gets.",
  renovated: "Ask what was actually renovated.",
  pests: "Ask about pests before you sign.",
  mold: "Ask about leaks and mold before you sign.",
  elevator: "Ask how often the elevator is down.",
  maintained: "Ask why so many repairs are still open.",
};

export function headline(claims: ClaimResult[]) {
  const bad = claims.filter((c) => c.verdict !== "supported");
  const stated = claims.filter((c) => c.verdict !== "undisclosed");
  const broken = stated.filter((c) => c.verdict === "contradicted").length;
  return {
    title: bad.length ? (ASK[bad[0].id] ?? "Look closer before you sign.") : "The record backs this listing up.",
    sub: stated.length
      ? `${broken} of ${stated.length} ${stated.length === 1 ? "claim" : "claims"} ${broken === 1 ? "doesn't" : "don't"} hold up${bad.length - broken ? `, and ${bad.length - broken} ${bad.length - broken === 1 ? "problem isn't" : "problems aren't"} mentioned.` : "."}`
      : bad.length
        ? `The listing makes no checkable claims, and leaves out ${bad.length} ${bad.length === 1 ? "problem" : "problems"}.`
        : "No checkable claims, and nothing alarming on record.",
  };
}

export const CATEGORY_LABEL: Record<Category, string> = {
  heat: "Heat and hot water",
  pests: "Pests",
  water: "Leaks and plumbing",
  mold: "Mold",
  noise: "Noise",
  elevator: "Elevator",
  safety: "Safety",
  construction: "Construction",
  maintenance: "Repairs",
  other: "Other",
};

export const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};
