import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { recent, type ActivityEvent } from "@/lib/activity";

export const metadata: Metadata = { title: "Activity", robots: { index: false, follow: false } };

const ACTIONS: { key: string; label: string }[] = [
  { key: "paste_listing", label: "Pasted a listing link" },
  { key: "bookmark", label: "Saved a building" },
  { key: "bilt_signin", label: "Signed in with Bilt" },
  { key: "bilt_checkout", label: "Started Bilt Checkout" },
  { key: "blockpass_checkout", label: "Started Block Pass checkout" },
  { key: "maps_open", label: "Opened a spot in Google Maps" },
];

const STEPS: { label: string; test: (p: string) => boolean }[] = [
  { label: "Home", test: (p) => p === "/" },
  { label: "Search", test: (p) => p.startsWith("/search") || p.startsWith("/check") },
  { label: "Report", test: (p) => p.startsWith("/report") },
  { label: "Building", test: (p) => p.startsWith("/building") },
  { label: "Move in", test: (p) => p.startsWith("/move-in") },
  { label: "The block", test: (p) => p.startsWith("/block") },
  { label: "Block Pass", test: (p) => p.startsWith("/pass") },
];

const ET = (t: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", ...o }).format(t);
const page = (p: string) => p.split("?")[0] || "/";

function tally<T>(xs: T[], key: (x: T) => string | undefined, n = 8) {
  const m = new Map<string, number>();
  for (const x of xs) {
    const k = key(x);
    if (k) m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m].sort((a, b) => b[1] - a[1]).slice(0, n);
}

function Bars({ title, rows, unit }: { title: string; rows: [string, number][]; unit?: string }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-5">
      <h2 className="text-[13px] tracking-wide text-muted-foreground uppercase">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-muted-foreground">Nothing yet.</p>}
      <ul className="flex flex-col gap-2">
        {rows.map(([k, v]) => (
          <li key={k} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-sm">
            <span className="truncate" title={k}>{k}</span>
            <span className="text-muted-foreground tabular-nums">
              {v.toLocaleString()}
              {unit ? ` ${unit}` : ""}
            </span>
            <span className="col-span-2 h-1.5 bg-mint/15">
              <span className="block h-full bg-mint" style={{ width: `${(v / max) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Everything the dashboard shows, worked out from the raw events. */
function summarize(ev: ActivityEvent[], days: number) {
  const views = ev.filter((e) => e.name === "pageview");
  const visitors = new Set(ev.map((e) => e.visitor));
  const sessions = new Map<string, ActivityEvent[]>();
  for (const e of [...ev].reverse()) sessions.set(e.session, [...(sessions.get(e.session) ?? []), e]);
  const dayAgo = Date.now() - 86_400_000;
  const today = new Set(ev.filter((e) => e.t > dayAgo).map((e) => e.visitor));

  const byDay = Array.from({ length: days }, (_, i) => {
    const t = Date.now() - (days - 1 - i) * 86_400_000;
    const d = ET(t, { month: "short", day: "numeric" });
    const same = ev.filter((e) => ET(e.t, { month: "short", day: "numeric" }) === d);
    return { d, visitors: new Set(same.map((e) => e.visitor)).size, views: same.filter((e) => e.name === "pageview").length };
  });
  const maxDay = Math.max(1, ...byDay.map((d) => d.visitors));

  const reached = STEPS.map((s) => [s.label, new Set(views.filter((v) => s.test(page(v.path))).map((v) => v.visitor)).size] as [string, number]);
  const actions = ACTIONS.map((a) => [a.label, ev.filter((e) => e.name === a.key).length] as [string, number]);
  return { ev, views, visitors, sessions, today, byDay, maxDay, reached, actions };
}

async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const key = process.env.ACTIVITY_KEY;
  if (!key || sp.key !== key)
    return (
      <main className="flex flex-1 items-center justify-center p-10">
        <p className="text-muted-foreground">This page needs its private link.</p>
      </main>
    );

  await connection(); // always live: reads the clock and the latest events
  const days = Math.min(30, Math.max(1, Number(sp.days) || 7));
  const { views, visitors, sessions, today, byDay, maxDay, reached, actions } = summarize(await recent(days), days);
  const stat = (label: string, v: number | string) => (
    <div className="flex flex-col gap-1 rounded-2xl border border-line bg-card p-5">
      <span className="text-[13px] tracking-wide text-muted-foreground uppercase">{label}</span>
      <span className="font-heading text-4xl tabular-nums">{typeof v === "number" ? v.toLocaleString() : v}</span>
    </div>
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl">Who&apos;s visiting</h1>
          <p className="text-sm text-muted-foreground">
            Last {days} days · anonymous visitors (a random id kept in each browser, no names or IPs) · times in New York · bots left out
          </p>
        </div>
        <nav className="flex gap-2 text-sm">
          {[1, 7, 30].map((d) => (
            <a key={d} href={`?key=${encodeURIComponent(String(sp.key))}&days=${d}`} className={d === days ? "border border-foreground px-3 py-1" : "border border-line px-3 py-1 text-muted-foreground"}>
              {d === 1 ? "24 hours" : `${d} days`}
            </a>
          ))}
        </nav>
      </header>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stat("Visitors", visitors.size)}
        {stat("In the last 24 hours", today.size)}
        {stat("Visits", sessions.size)}
        {stat("Pages per visit", sessions.size ? (views.length / sessions.size).toFixed(1) : "0")}
      </div>

      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-5">
        <h2 className="text-[13px] tracking-wide text-muted-foreground uppercase">Visitors by day</h2>
        <div className="flex h-36 items-end gap-2">
          {byDay.map((d) => (
            <div key={d.d} className="flex min-w-0 flex-1 flex-col items-center gap-1" title={`${d.visitors} visitors, ${d.views} page views`}>
              <span className="text-xs text-muted-foreground tabular-nums">{d.visitors || ""}</span>
              <span className="w-full max-w-10 bg-mint" style={{ height: `${(d.visitors / maxDay) * 96}px` }} />
              <span className="truncate text-[11px] text-muted-foreground">{d.d}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Bars title="How far visitors got" rows={reached} unit="visitors" />
        <Bars title="What they did" rows={actions} />
        <Bars title="Top pages" rows={tally(views, (v) => page(v.path))} />
        <Bars title="Came from" rows={tally([...sessions.values()].map((s) => s[0]), (e) => e.utm || e.ref || "Direct or unknown")} unit="visits" />
        <Bars title="Countries" rows={tally([...sessions.values()].map((s) => s[0]), (e) => (e.city ? `${e.city}, ${e.country ?? ""}` : e.country) || "Unknown")} unit="visits" />
        <Bars title="Devices" rows={tally([...sessions.values()].map((s) => s[0]), (e) => [e.device, e.browser, e.os].filter(Boolean).join(" · "))} unit="visits" />
      </div>

      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-5">
        <h2 className="text-[13px] tracking-wide text-muted-foreground uppercase">Recent visits</h2>
        <ul className="flex flex-col divide-y divide-line">
          {[...sessions.values()]
            .sort((a, b) => b[0].t - a[0].t)
            .slice(0, 40)
            .map((s) => {
              const first = s[0];
              const path = s.filter((e) => e.name === "pageview").map((e) => page(e.path));
              const did = s.filter((e) => e.name !== "pageview").map((e) => ACTIONS.find((a) => a.key === e.name)?.label ?? e.name);
              return (
                <li key={first.session} className="flex flex-col gap-1 py-3 text-sm">
                  <span className="flex flex-wrap gap-x-3 text-muted-foreground">
                    <span className="text-foreground">{ET(first.t, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
                    <span>{[first.city, first.country].filter(Boolean).join(", ") || "Unknown place"}</span>
                    <span>{[first.device, first.browser].filter(Boolean).join(" · ")}</span>
                    {(first.utm || first.ref) && <span>from {first.utm || first.ref}</span>}
                    <span>visitor {first.visitor.slice(0, 6)}</span>
                  </span>
                  <span className="break-words">{path.join("  →  ") || "(no page views)"}</span>
                  {did.length > 0 && <span className="text-mint">{did.join(" · ")}</span>}
                </li>
              );
            })}
        </ul>
      </section>
    </main>
  );
}

type Params = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function ActivityPage({ searchParams }: Params) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center p-10 text-muted-foreground">Counting visitors…</main>}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}
