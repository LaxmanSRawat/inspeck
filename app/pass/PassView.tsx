"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MaybeImage } from "@/components/brand/MaybeImage";
import { Pidge } from "@/components/brand/Pidge";
import { ScoreBadge } from "@/components/ScoreBadge";
import { useSaved } from "@/lib/saved";
import { setPassActive } from "@/lib/use-pass";
import { cn } from "@/lib/utils";

type Pass = { active: boolean; since?: string; event?: string };
const PERKS = ["Unlimited listing reports", "Every complaint on record, not just 5 years", "Saved buildings, re-checked every night", "An alert when a saved building gets a new complaint"];

export function PassView({ initial, welcome }: { initial: Pass; welcome: boolean }) {
  const [pass, setPass] = useState(initial);
  const saved = useSaved();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const waiting = welcome && !pass.active;

  useEffect(() => setPassActive(pass.active), [pass.active]);

  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(async () => setPass(await (await fetch("/api/pass", { cache: "no-store" })).json()), 2000);
    return () => clearInterval(t);
  }, [waiting]);

  async function join() {
    setBusy(true);
    setError(null);
    const r = await fetch("/api/whop/checkout", { method: "POST" });
    const j = await r.json();
    if (j.url) window.location.href = j.url;
    else {
      setError(j.error ?? "Couldn't open Whop checkout.");
      setBusy(false);
    }
  }

  return (
    <div className="grid flex-1 grid-cols-1 gap-10 lg:grid-cols-[420px_minmax(0,1fr)]">
      <section className={cn("relative isolate flex h-fit flex-col gap-5 overflow-hidden rounded-3xl border p-7 transition-colors", pass.active ? "border-mint bg-card" : "border-line bg-card")}>
        <div aria-hidden className="toile-art pass-toile-edge absolute inset-0 -z-10" />
        <MaybeImage src="/illustrations/illus-pass-card.webp" width={1200} height={760} className="toile-alt absolute inset-0 -z-10 size-full object-cover opacity-35" />
        <span className="w-fit rounded-full border border-violet px-3 py-1 text-xs text-violet">Block Pass</span>
        <h1 className="font-heading text-4xl leading-tight">{pass.active ? "You're in. I'm on watch." : "Keep watch on every building you love."}</h1>
        {!pass.active && <p className="text-muted-foreground">$4.99 a month · cancel anytime</p>}
        <ul className="flex flex-col gap-2.5 text-[15px]">
          {PERKS.map((p) => (
            <li key={p} className="flex items-center gap-3">
              <span className={cn("flex size-5 items-center justify-center rounded-full", pass.active ? "bg-mint text-background" : "border border-input text-muted-foreground")}>
                <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                  <path d="M2.5 6.2 L5 8.5 L9.5 3.5" />
                </svg>
              </span>
              {p}
            </li>
          ))}
        </ul>
        {pass.active ? (
          <p className="text-sm text-mint">Unlocked by Whop{pass.since ? ` on ${new Date(pass.since).toLocaleString()}` : ""}.</p>
        ) : waiting ? (
          <p className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3 text-sm" aria-live="polite">
            <span className="pulse-dot size-2.5 rounded-full bg-mint" />
            Payment sent. Waiting for Whop to confirm…
          </p>
        ) : (
          <button type="button" data-track="blockpass_checkout" onClick={join} disabled={busy} className="rounded-full bg-mint py-3.5 font-semibold text-background hover:brightness-110 disabled:opacity-60">
            {busy ? "Opening Whop…" : "Join with Whop"}
          </button>
        )}
        {error && <p className="text-sm text-flag">{error}</p>}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-heading text-3xl">Saved buildings</h2>
          <span className="text-sm text-muted-foreground">{pass.active ? "Checked nightly at 2 AM" : "Nightly checks with Block Pass"}</span>
        </div>
        {saved.length === 0 ? (
          <div className="flex items-center gap-4 rounded-3xl border border-dashed border-line p-8 text-muted-foreground">
            <Pidge pose="sleep" size={64} />
            <p>
              Nothing saved yet. Open a <Link href="/search" className="text-mint hover:underline">listing report</Link> and tap &ldquo;Save building&rdquo;.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {saved.map((s) => (
              <li key={s.url}>
                <Link href={`/report?url=${encodeURIComponent(s.url)}`} className={cn("flex items-center gap-4 rounded-2xl border border-line px-4 py-3 hover:border-input", !pass.active && "opacity-60")}>
                  <ScoreBadge score={s.score} />
                  <span className="flex-1 font-semibold">{s.name}</span>
                  <span className="text-sm text-muted-foreground">{pass.active ? "No change since you saved it" : "Locked"}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto hidden items-end gap-2 self-end md:flex">
          <span data-tail="right" className="say px-3.5 py-2 text-lg leading-tight">
            I&apos;ll keep an eye out
            <br />
            while you sleep.
          </span>
          <Pidge pose={pass.active ? "celebrate" : "pass"} size={84} />
        </div>
      </section>
    </div>
  );
}
