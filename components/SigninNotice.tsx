"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

/** Shown when "Sign in with Bilt" is used away from the local demo run (Bilt's hackathon redirect limit). */
export function SigninNotice() {
  const sp = useSearchParams();
  const [hidden, setHidden] = useState(false);
  const kind = sp.get("signin");
  if (hidden || !kind) return null;
  const text =
    kind === "local-only"
      ? "Bilt sign-in for this hackathon only returns to the local demo app (localhost:45454), so it can't finish on this site. Rewards shown here come from the demo member's account."
      : "Bilt sign-in didn't finish. Try again.";
  return (
    <div role="status" className="fixed inset-x-0 top-20 z-50 mx-auto flex w-fit max-w-[min(640px,calc(100%-2rem))] items-start gap-3 rounded-2xl border border-line bg-popover px-4 py-3 text-sm shadow-xl">
      <span>{text}</span>
      <button type="button" onClick={() => setHidden(true)} aria-label="Dismiss" className="text-muted-foreground hover:text-foreground">
        ×
      </button>
    </div>
  );
}
