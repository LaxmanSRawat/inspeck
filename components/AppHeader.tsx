import Link from "next/link";
import type { ReactNode } from "react";
import { APP_NAME, Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

export type Step = "search" | "report" | "building" | "sign" | "movein" | "block" | "none";

const STEPS: { key: Step; label: string }[] = [
  { key: "search", label: "Search" },
  { key: "report", label: "Report" },
  { key: "building", label: "Building" },
  { key: "sign", label: "Before you sign" },
  { key: "movein", label: "Move in" },
  { key: "block", label: "The block" },
];

export function SignInLink() {
  return (
    <a href="/api/bilt/login" className="rounded-full border border-line px-3.5 py-1.5 text-[13px] text-muted-foreground hover:text-foreground">
      Sign in with Bilt
    </a>
  );
}

export function AppHeader({ step = "none", hrefs = {}, right }: { step?: Step; hrefs?: Partial<Record<Step, string>>; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-background/85 px-6 backdrop-blur md:px-10">
      <Link href="/" className="flex shrink-0 items-center gap-2.5 text-foreground md:w-56">
        <Logo />
        <span className="font-semibold">{APP_NAME}</span>
      </Link>
      <nav aria-label="Your move" className="hidden items-center gap-1 text-sm whitespace-nowrap lg:flex">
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
      <div className="flex items-center justify-end gap-4 md:w-56">
        <Link href="/pass" className="hidden text-[13px] text-muted-foreground hover:text-foreground sm:inline">
          Block Pass
        </Link>
        {right ?? <SignInLink />}
      </div>
    </header>
  );
}
