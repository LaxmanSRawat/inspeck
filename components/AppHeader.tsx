import Link from "next/link";
import { APP_NAME, Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

export type Step = "search" | "report" | "building" | "movein" | "block" | "none";

const STEPS: { key: Step; label: string }[] = [
  { key: "search", label: "Search" },
  { key: "report", label: "Report" },
  { key: "building", label: "Building" },
  { key: "movein", label: "Move in" },
  { key: "block", label: "The block" },
];

export function AppHeader({ step = "none", hrefs = {}, member }: { step?: Step; hrefs?: Partial<Record<Step, string>>; member?: { initial: string; label: string } | null }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-background/85 px-6 backdrop-blur md:px-10">
      <Link href="/" className="flex w-56 items-center gap-2.5 text-foreground">
        <Logo />
        <span className="font-semibold">{APP_NAME}</span>
      </Link>
      <nav aria-label="Your move" className="hidden items-center gap-1 text-sm md:flex">
        {STEPS.map((s) => {
          const href = hrefs[s.key];
          const cls = cn(
            "rounded-full px-3.5 py-2 transition-colors",
            s.key === step ? "bg-foreground font-semibold text-background" : href ? "text-muted-foreground hover:text-foreground" : "text-muted-foreground/40",
          );
          return href && s.key !== step ? (
            <Link key={s.key} href={href} className={cls}>
              {s.label}
            </Link>
          ) : (
            <span key={s.key} className={cls} aria-current={s.key === step ? "step" : undefined}>
              {s.label}
            </span>
          );
        })}
      </nav>
      <div className="flex w-56 justify-end">
        {member ? (
          <span className="flex items-center gap-2 rounded-full border border-line py-1.5 pr-3 pl-1.5 text-[13px] text-muted-foreground">
            <span className="flex size-6 items-center justify-center rounded-full bg-violet text-xs font-semibold text-background">{member.initial}</span>
            {member.label}
          </span>
        ) : (
          <Link href="/" className="rounded-full border border-line px-3.5 py-1.5 text-[13px] text-muted-foreground hover:text-foreground">
            Sign in with Bilt
          </Link>
        )}
      </div>
    </header>
  );
}
