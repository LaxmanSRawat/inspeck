"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether this browser has an active Block Pass. Asked of /api/pass once per page load,
 * remembered for the tab so the header doesn't flicker, and updated the moment the pass page sees it go active.
 */
const KEY = "pass-active";
let asked = false;

function subscribe(cb: () => void) {
  if (!asked) {
    asked = true;
    fetch("/api/pass", { cache: "no-store" })
      .then((r) => r.json())
      .then((p: { active?: boolean }) => setPassActive(!!p.active))
      .catch(() => {});
  }
  window.addEventListener("pass-status", cb);
  return () => window.removeEventListener("pass-status", cb);
}

export function setPassActive(active: boolean) {
  if ((sessionStorage.getItem(KEY) === "1") === active) return;
  sessionStorage.setItem(KEY, active ? "1" : "0");
  window.dispatchEvent(new Event("pass-status"));
}

export function usePassActive() {
  return useSyncExternalStore(subscribe, () => sessionStorage.getItem(KEY) === "1", () => false);
}
