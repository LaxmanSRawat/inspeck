"use client";

import Link from "next/link";
import { usePassActive } from "@/lib/use-pass";
import { cn } from "@/lib/utils";

/** Header link to Block Pass. Once subscribed it shows a cobalt seal and "Active" instead of the nudge. */
export function PassLink({ nudge }: { nudge?: boolean }) {
  const active = usePassActive();
  if (active)
    return (
      <Link href="/pass" title="Block Pass is active: I re-check your saved buildings every night" className="pass-active hidden items-center gap-1.5 text-[13px] whitespace-nowrap text-foreground sm:inline-flex">
        <svg viewBox="0 0 20 20" aria-hidden className="size-4 text-mint">
          <path d="M10 1.5 12.2 3.3 15 3.1 15.8 5.8 18.3 7.2 17.4 9.9 18.3 12.6 15.8 14 15 16.7 12.2 16.5 10 18.3 7.8 16.5 5 16.7 4.2 14 1.7 12.6 2.6 9.9 1.7 7.2 4.2 5.8 5 3.1 7.8 3.3Z" fill="currentColor" />
          <path d="M6.6 10.2 8.9 12.4 13.4 7.7" fill="none" stroke="var(--brand-night-3)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="font-medium">Block Pass</span>
        <span className="rounded-full border border-mint px-1.5 py-px text-[11px] leading-4 font-medium text-mint">Active</span>
      </Link>
    );
  return (
    <Link href="/pass" className={cn("hidden text-[13px] whitespace-nowrap text-muted-foreground hover:text-foreground sm:inline", nudge && "pass-nudge font-medium text-mint")}>
      Block Pass
    </Link>
  );
}
