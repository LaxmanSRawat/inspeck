"use client";

import { useEffect, useState } from "react";
import { BUNDLE, usd, type BundleItem } from "@/lib/movein";
import { cn } from "@/lib/utils";

const ICONS: Record<BundleItem["icon"], string> = {
  truck: "M2 6 H13 V16 H2 Z M13 9 H17 L20 12 V16 H13 M6 18.5 a1.5 1.5 0 1 0 0.01 0 M16 18.5 a1.5 1.5 0 1 0 0.01 0",
  sparkle: "M11 2 L12.6 8.4 L19 10 L12.6 11.6 L11 18 L9.4 11.6 L3 10 L9.4 8.4 Z M18 15 L18.7 17.3 L21 18 L18.7 18.7 L18 21 L17.3 18.7 L15 18 L17.3 17.3 Z",
  shield: "M11 2 L19 5 V11 C19 16 15.5 19 11 21 C6.5 19 3 16 3 11 V5 Z M7.5 11 L10 13.5 L14.5 9",
  wifi: "M2 9 C7 4 15 4 20 9 M5 12.5 C8.5 9.5 13.5 9.5 17 12.5 M8 16 C10 14.5 12 14.5 14 16 M11 19 V19.1",
  key: "M7 14.5 a4 4 0 1 1 3.2 -6.4 L20 8 V11 H17 V13 H14 L12.5 14.5 M7 12.5 V12.6",
};

export function BundlePicker({ listingUrl, listingName, details, preset }: { listingUrl: string; listingName: string; details?: Record<string, string>; preset?: string[] }) {
  const [picked, setPicked] = useState(() => new Set(preset ?? BUNDLE.filter((b) => b.preset).map((b) => b.sku)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<{ id: string; url: string } | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const blockHref = (id: string) => `/block?url=${encodeURIComponent(listingUrl)}&sessionId=${id}`;

  // Bilt Checkout runs in its own tab; poll the session until Bilt reports it done.
  useEffect(() => {
    if (!session) return;
    const t = setInterval(async () => {
      const r = await fetch(`/api/checkout/status?id=${session.id}`, { cache: "no-store" });
      const j = await r.json();
      if (j.status) setStatus(j.status);
      if (j.status === "COMPLETED") window.location.href = blockHref(session.id);
    }, 2500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);
  const chosen = BUNDLE.filter((b) => picked.has(b.sku));
  const total = chosen.reduce((s, b) => s + b.cents, 0);

  const toggle = (sku: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(sku)) n.delete(sku);
      else n.add(sku);
      return n;
    });

  async function checkout() {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ skus: [...picked], listingUrl, listingName, details }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setSession({ id: j.sessionId, url: j.checkoutUrl });
      window.open(j.checkoutUrl, "_blank", "noopener");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {BUNDLE.map((b, i) => {
          const on = picked.has(b.sku);
          return (
            <li key={b.sku} className="rise" style={{ animationDelay: `${i * 70}ms` }}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(b.sku)}
                className={cn("flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors", on ? "border-mint bg-card" : "border-line hover:border-input")}
              >
                <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl border", on ? "border-mint text-mint" : "border-line text-muted-foreground")}>
                  <svg viewBox="0 0 22 22" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={ICONS[b.icon]} />
                  </svg>
                </span>
                <span className="flex flex-1 flex-col gap-0.5">
                  <span className="font-semibold">{b.name}</span>
                  <span className="text-sm text-muted-foreground">{b.sub}</span>
                </span>
                <span className="text-sm tabular-nums">{usd(b.cents)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <aside className="flex h-fit flex-col gap-4 rounded-3xl border border-line bg-card p-6">
        <h2 className="font-heading text-2xl">Your move-in bundle</h2>
        <ul className="flex flex-col gap-2 text-sm">
          {chosen.map((b) => (
            <li key={b.sku} className="flex justify-between">
              <span>{b.name}</span>
              <span className="tabular-nums text-muted-foreground">{usd(b.cents)}</span>
            </li>
          ))}
          {!chosen.length && <li className="text-muted-foreground">Nothing picked yet.</li>}
        </ul>
        <div className="flex justify-between border-t border-line pt-3 text-lg">
          <span>Total</span>
          <b className="font-semibold tabular-nums">{usd(total)}</b>
        </div>
        {session ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-line p-4 text-sm" aria-live="polite">
            <p className="flex items-center gap-3">
              <span className="pulse-dot size-2.5 rounded-full bg-mint" />
              {status === "COMPLETED" ? "Paid. Heading to your block…" : "Bilt Checkout is open in a new tab. Waiting for your payment…"}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <a href={session.url} target="_blank" rel="noreferrer" className="text-mint hover:underline">
                Reopen checkout
              </a>
              <a href={blockHref(session.id)} className="text-muted-foreground hover:text-foreground">
                Skip to the block
              </a>
            </div>
          </div>
        ) : null}
        <button
          type="button"
          disabled={!chosen.length || busy || !!session}
          onClick={checkout}
          className="flex items-center justify-center gap-2 rounded-full bg-foreground py-3.5 font-semibold text-background transition hover:brightness-95 disabled:opacity-50"
        >
          {busy ? <span className="pulse-dot size-2.5 rounded-full bg-mint" /> : null}
          {busy ? "Opening Bilt Checkout…" : "Check out with Bilt"}
        </button>
        {error && <p className="text-sm text-flag">{error}</p>}
        <p className="text-xs text-muted-foreground">Bilt Checkout, staging. Use a test card; no real money moves. Then we&apos;ll show you around the block.</p>
      </aside>
    </div>
  );
}
