"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useState } from "react";
import { Pidge } from "@/components/brand/Pidge";

const KEY = "error-retries";

/** Retries on its own (up to 3 times, a couple of seconds apart) before asking the person to. */
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  const [tries] = useState(() => (typeof sessionStorage === "undefined" ? 0 : Number(sessionStorage.getItem(KEY) ?? 0)));
  const auto = tries < 3;

  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => {
      sessionStorage.setItem(KEY, String(tries + 1));
      startTransition(() => {
        router.refresh();
        reset();
      });
    }, 1500 + tries * 1000);
    return () => clearTimeout(t);
  }, [auto, tries, reset, router]);

  useEffect(() => {
    // a page that renders fine clears the counter (see the reset below)
    const ok = setTimeout(() => sessionStorage.removeItem(KEY), 15000);
    return () => clearTimeout(ok);
  }, []);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <Pidge pose="confused" size={120} />
      <h1 className="font-heading text-4xl">{auto ? "One sec, retrying…" : "The city records are being slow."}</h1>
      <p className="flex items-center gap-2 text-muted-foreground">
        {auto ? <span className="pulse-dot size-2 rounded-full bg-mint" /> : null}
        {auto ? "Something hiccuped. I'll try again on my own." : (error.message || "Something went wrong.") + " Give it another try in a moment."}
      </p>
      {!auto && (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem(KEY);
              window.location.reload();
            }}
            className="rounded-full bg-mint px-6 py-3 font-semibold text-background"
          >
            Try again
          </button>
          <Link href="/search" className="rounded-full border border-input px-6 py-3">
            Browse a neighborhood
          </Link>
        </div>
      )}
    </main>
  );
}
