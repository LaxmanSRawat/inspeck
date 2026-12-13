"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

// Anonymous activity tracking (see lib/activity.ts). A random visitor id in localStorage, a session id per tab;
// no cookies, names or IPs. Page views on every route change, plus a few actions:
// - any element with data-track="<action>" (and optional data-track-<prop>) when clicked
// - Bilt sign-in links, Google Maps links, and saving a building ("listing-saved").

const id = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36);

function ids() {
  let visitor = localStorage.getItem("vid");
  if (!visitor) localStorage.setItem("vid", (visitor = id()));
  let session = sessionStorage.getItem("sid");
  let fresh = false;
  if (!session) {
    sessionStorage.setItem("sid", (session = id()));
    fresh = true;
  }
  return { visitor, session, fresh };
}

const PRIVATE = ["sessionId", "session_id", "code", "state"];

function cleanPath() {
  const u = new URL(location.href);
  for (const k of PRIVATE) u.searchParams.delete(k);
  return (u.pathname + u.search).slice(0, 300);
}

export function track(name: string, props?: Record<string, string | number | boolean>) {
  try {
    if (location.pathname.startsWith("/admin")) return;
    const { visitor, session, fresh } = ids();
    const u = new URL(location.href);
    const ref = fresh && document.referrer && !document.referrer.startsWith(location.origin) ? new URL(document.referrer).host : undefined;
    const utm = ["utm_source", "utm_medium", "utm_campaign"].map((k) => u.searchParams.get(k)).filter(Boolean).join(" / ") || undefined;
    const body = JSON.stringify({ name, path: cleanPath(), visitor, session, ref, utm, props });
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" })))
      fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
  } catch {}
}

export function Analytics() {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  useEffect(() => {
    track("pageview");
  }, [pathname, search]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-track], a[href]");
      if (!el) return;
      if (el.dataset.track) {
        const props: Record<string, string> = {};
        for (const [k, v] of Object.entries(el.dataset)) if (k.startsWith("track") && k !== "track" && v) props[k.slice(5).toLowerCase()] = v;
        track(el.dataset.track, props);
        return;
      }
      const href = el.getAttribute("href") ?? "";
      if (href.startsWith("/api/bilt/login")) track("bilt_signin");
      else if (href.includes("google.com/maps")) track("maps_open", { place: el.closest("[id^=spot-]")?.querySelector(".font-semibold")?.textContent ?? "" });
    };
    const onSaved = (e: Event) => track("bookmark", { building: ((e as CustomEvent<{ name?: string }>).detail?.name ?? "").slice(0, 120) });
    document.addEventListener("click", onClick, { capture: true });
    window.addEventListener("listing-saved", onSaved);
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("listing-saved", onSaved);
    };
  }, []);

  return null;
}
