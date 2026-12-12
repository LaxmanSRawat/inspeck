import { cn } from "@/lib/utils";

export const scoreColor = (s: number | null) => (s == null ? "text-muted-foreground border-line" : s >= 75 ? "text-mint border-mint" : s >= 55 ? "text-amber border-amber" : "text-flag border-flag");

export function ScoreBadge({ score, className }: { score: number | null; className?: string }) {
  return (
    <span title="Building score from city records, 0 to 100" className={cn("rounded-lg border px-1.5 py-0.5 text-xs font-semibold tabular-nums", scoreColor(score), className)}>
      {score ?? "–"}
    </span>
  );
}
