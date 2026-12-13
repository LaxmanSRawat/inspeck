"use client";

import { useEffect, useState } from "react";
import { BUNDLE, usd, type BundleItem } from "@/lib/movein";
import { MaybeImage } from "@/components/brand/MaybeImage";
import { cn } from "@/lib/utils";
import { Bilt } from "@/components/brand/BiltLogo";

// Spot art per service (ASSETS.md I06). Lock change and internet art are specified but not generated yet; until
// they exist those two show a line icon drawn at the same size as the art, so the cards still line up.
const ART: Record<string, string> = { "movers-2br": "bundle-movers", "deep-clean": "bundle-cleaning", "renters-ins": "bundle-insurance", "lock-change": "bundle-lock", "internet-setup": "bundle-internet" };

const ICONS: Record<BundleItem["icon"], string> = {
  truck: "M2 6 H13 V16 H2 Z M13 9 H17 L20 12 V16 H13 M6 18.5 a1.5 1.5 0 1 0 0.01 0 M16 18.5 a1.5 1.5 0 1 0 0.01 0",
  sparkle: "M11 2 L12.6 8.4 L19 10 L12.6 11.6 L11 18 L9.4 11.6 L3 10 L9.4 8.4 Z M18 15 L18.7 17.3 L21 18 L18.7 18.7 L18 21 L17.3 18.7 L15 18 L17.3 17.3 Z",
  shield: "M11 2 L19 5 V11 C19 16 15.5 19 11 21 C6.5 19 3 16 3 11 V5 Z M7.5 11 L10 13.5 L14.5 9",
  wifi: "M2 9 C7 4 15 4 20 9 M5 12.5 C8.5 9.5 13.5 9.5 17 12.5 M8 16 C10 14.5 12 14.5 14 16 M11 19 V19.1",
  key: "M3 11 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M11 11 H20 M16.5 11 V14 M20 11 V15 M7 11 V11.1",
};

// Estimate only: Bilt doesn't publish an earn rate for Checkout purchases, so we assume 1 point per $1.
export const estPoints = (cents: number) => Math.floor(cents / 100);

/** Pick the move-in services (controlled). */
export function BundleGrid({ picked, onToggle, why }: { picked: Set<string>; onToggle: (sku: string) => void; why?: Record<string, string> }) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {BUNDLE.map((b, i) => {
        const on = picked.has(b.sku);
        return (
          <li key={b.sku} className="rise" style={{ animationDelay: `${i * 60}ms` }}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(b.sku)}
              className={cn("flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors", on ? "border-mint bg-background" : "border-line hover:border-input")}
            >
              <MaybeImage
                src={`/illustrations/${ART[b.sku] ?? "none"}.png`}
                width={56}
                height={56}
                className="size-14 shrink-0 object-contain"
                fallback={
                  <span className="flex size-14 shrink-0 items-center justify-center text-mint">
                    <svg viewBox="0 0 22 22" className="size-10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d={ICONS[b.icon]} />
                    </svg>
                  </span>
                }
              />
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="font-semibold">{b.name}</span>
                <span className="text-sm text-muted-foreground">{b.sub}</span>
                {why?.[b.sku] && <span className="text-xs text-amber">{why[b.sku]}</span>}
              </span>
              <span className="flex flex-col items-end text-sm tabular-nums">
                {usd(b.cents)}
                <span className="text-[11px] text-violet">+{estPoints(b.cents).toLocaleString()} pts</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Order summary and the Bilt Checkout hand-off (checkout opens in its own tab; we poll the session). */
export function CheckoutPanel({ picked, listingUrl, listingName, details }: { picked: Set<string>; listingUrl: string; listingName: string; details: Record<string, string> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<{ id: string; url: string } | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const blockHref = (id: string) => `/block?url=${encodeURIComponent(listingUrl)}&sessionId=${id}`;
  const chosen = BUNDLE.filter((b) => picked.has(b.sku));
  const total = chosen.reduce((s, b) => s + b.cents, 0);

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
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-background p-5">
      <h3 className="font-heading text-2xl">Your move-in bundle</h3>
      <ul className="flex flex-col gap-2 text-sm">
        {chosen.map((b) => (
          <li key={b.sku} className="flex justify-between">
            <span>{b.name}</span>
            <span className="tabular-nums text-muted-foreground">{usd(b.cents)}</span>
          </li>
        ))}
        {!chosen.length && <li className="text-muted-foreground">Nothing picked yet.</li>}
      </ul>
      <div className="flex items-baseline justify-between border-t border-line pt-3 text-lg">
        <span>Total</span>
        <b className="font-semibold tabular-nums">{usd(total)}</b>
      </div>
      {total > 0 && (
        <p className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground"><Bilt /> points on this purchase</span>
          <span className="text-violet" title="Estimate: about 1 point per $1. Bilt hasn't published an earn rate for Checkout purchases.">
            ~{estPoints(total).toLocaleString()} pts (est.)
          </span>
        </p>
      )}
      {session ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-line p-4 text-sm" aria-live="polite">
          <p className="flex items-center gap-3">
            <span className="pulse-dot size-2.5 rounded-full bg-mint" />
            {status === "COMPLETED" ? "Paid. Heading to your block…" : <span><Bilt /> Checkout is open in a new tab. Waiting for your payment…</span>}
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
        data-track="bilt_checkout"
        data-track-total={String(total)}
        onClick={checkout}
        className="flex items-center justify-center gap-2 rounded-full bg-foreground py-3.5 font-semibold text-background transition hover:brightness-95 disabled:opacity-50"
      >
        {busy ? <span className="pulse-dot size-2.5 rounded-full bg-mint" /> : null}
        {busy ? <span>Opening <Bilt /> Checkout…</span> : <span>Check out with <Bilt /></span>}
      </button>
      {error && <p className="text-sm text-flag">{error}</p>}
    </div>
  );
}
