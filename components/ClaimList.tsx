import type { ClaimResult } from "@/lib/claims";
import { cn } from "@/lib/utils";

const MARK = {
  contradicted: { label: "Doesn't hold up", cls: "border-flag text-flag", icon: "M3 3 L9 9 M9 3 L3 9" },
  undisclosed: { label: "Not mentioned", cls: "border-amber text-amber", icon: "M6 2.5 V7 M6 9.3 V9.4" },
  supported: { label: "Checks out", cls: "border-mint text-mint", icon: "M2.5 6.2 L5 8.5 L9.5 3.5" },
} as const;

export function ClaimList({ claims }: { claims: ClaimResult[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {claims.map((c, i) => {
        const m = MARK[c.verdict];
        return (
          <li key={c.id} className="rise" style={{ animationDelay: `${150 + i * 150}ms` }}>
            <details className="group rounded-2xl border border-line bg-card open:border-input">
              <summary className="flex cursor-pointer list-none items-start gap-4 p-4 [&::-webkit-details-marker]:hidden">
                <span className={cn("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2", m.cls)} aria-label={m.label}>
                  <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d={m.icon} />
                  </svg>
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-[13px] tracking-wide text-muted-foreground uppercase">{c.topic}</span>
                    <span className={cn("text-xs", m.cls.split(" ")[1])}>{m.label}</span>
                  </span>
                  <span className={cn("text-[15px] leading-snug", c.verdict === "undisclosed" ? "text-muted-foreground italic" : "font-heading text-lg")}>
                    {c.verdict === "undisclosed" ? c.claim : `“${c.claim}”`}
                  </span>
                  <span className="text-sm text-foreground/90">{c.summary}</span>
                </span>
                <svg viewBox="0 0 12 12" className="mt-1.5 size-3 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M2.5 4.5 L6 8 L9.5 4.5" />
                </svg>
              </summary>
              <div className="flex flex-col gap-3 border-t border-line px-4 pt-3 pb-4 pl-14">
                <p className="text-sm text-muted-foreground">
                  <b className="font-semibold text-foreground">What this means: </b>
                  {c.meaning}
                </p>
                {c.evidence.length > 0 && (
                  <ul className="flex flex-col divide-y divide-line text-[13px]">
                    {c.evidence.slice(0, 6).map((r) => (
                      <li key={r.id} className="flex gap-3 py-1.5">
                        <span className="w-20 shrink-0 text-muted-foreground tabular-nums">{r.date}</span>
                        <span className="w-24 shrink-0 text-muted-foreground">{r.source}</span>
                        <span className="min-w-0 flex-1 truncate" title={r.text}>
                          {r.floor != null ? `Floor ${r.floor} · ` : ""}
                          {r.text.toLowerCase()}
                        </span>
                        <a href={r.url} target="_blank" rel="noreferrer" className="shrink-0 text-mint hover:underline">
                          source
                        </a>
                      </li>
                    ))}
                    {c.evidence.length > 6 && <li className="py-1.5 text-muted-foreground">and {c.evidence.length - 6} more records</li>}
                  </ul>
                )}
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
