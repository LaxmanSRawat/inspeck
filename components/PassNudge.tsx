"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pidge } from "@/components/brand/Pidge";
import type { Saved } from "@/lib/saved";
import { cn } from "@/lib/utils";
import { usePassActive } from "@/lib/use-pass";

/**
 * Pecky's Block Pass nudges. `toast`: pops up whenever a building is saved (mounted once in the layout).
 * `card`: a small card on Find and check, dismissible, remembered in the browser.
 */
export function PassNudge({ mode }: { mode: "toast" | "card" }) {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [hidden, setHidden] = useState(mode === "card");

  useEffect(() => {
    if (mode === "card") {
      const t = setTimeout(() => setHidden(localStorage.getItem("pass-nudge-dismissed") === "1"), 1200);
      return () => clearTimeout(t);
    }
    let timer: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      setSaved((e as CustomEvent<Saved>).detail);
      clearTimeout(timer);
      timer = setTimeout(() => setSaved(null), 9000);
    };
    window.addEventListener("listing-saved", on);
    return () => {
      window.removeEventListener("listing-saved", on);
      clearTimeout(timer);
    };
  }, [mode]);

  const active = usePassActive();
  const open = mode === "toast" ? !!saved && !active : !hidden && !active;
  if (!open) return null;
  const close = () => {
    if (mode === "card") {
      localStorage.setItem("pass-nudge-dismissed", "1");
      setHidden(true);
    } else setSaved(null);
  };
  return (
    <div
      role={mode === "toast" ? "status" : "complementary"}
      aria-label="Block Pass"
      className={cn(
        "rise z-50 flex w-[330px] max-w-[calc(100vw-2rem)] items-end gap-3 rounded-2xl border border-line bg-background/95 p-3 pr-4 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.35)] backdrop-blur",
        mode === "toast" ? "fixed bottom-4 left-1/2 -translate-x-1/2 md:left-auto md:right-4 md:translate-x-0" : "absolute bottom-10 left-4",
      )}
    >
      <Pidge pose="pass" size={60} className="-mb-1 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="text-sm leading-snug">
          {mode === "toast" ? (
            <>
              <b className="font-semibold">Saved{saved?.name ? ` ${saved.name}` : ""}.</b> With Block Pass I re-check it every night and tell you the moment a new complaint lands.
            </>
          ) : (
            <>
              <b className="font-semibold">Psst.</b> Save the buildings you like and Block Pass watches them for you every night, with alerts for new complaints.
            </>
          )}
        </p>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/pass" className="font-semibold text-mint underline-offset-4 hover:underline">
            See Block Pass
          </Link>
          <button type="button" onClick={close} className="text-muted-foreground hover:text-foreground">
            {mode === "toast" ? "Close" : "Not now"}
          </button>
        </div>
      </div>
    </div>
  );
}
