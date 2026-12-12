import { scoreColor } from "@/components/ScoreBadge";
import { cn } from "@/lib/utils";

export function ScoreRing({ score, size = 96 }: { score: number; size?: number }) {
  const r = 42, c = 2 * Math.PI * r;
  return (
    <div className={cn("relative shrink-0", scoreColor(score).split(" ")[0])} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--brand-line)" strokeWidth="7" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} className="score-ring" style={{ ["--ring-from" as string]: c }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-heading text-3xl text-foreground tabular-nums">{score}</span>
    </div>
  );
}
