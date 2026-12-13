"use client";

import { useSyncExternalStore } from "react";

// Saved buildings, kept in the browser (hackathon scope).
export type Saved = { url: string; name: string; score: number; records: number; savedAt: string };
const KEY = "saved-buildings";
const listeners = new Set<() => void>();
let snapshot: string | null = null;

const read = () => (typeof localStorage === "undefined" ? "[]" : (localStorage.getItem(KEY) ?? "[]"));
const parse = (s: string): Saved[] => {
  try {
    return JSON.parse(s);
  } catch {
    return [];
  }
};
const cache = new Map<string, Saved[]>();
const getSnapshot = () => {
  snapshot = read();
  if (!cache.has(snapshot)) cache.set(snapshot, parse(snapshot));
  return cache.get(snapshot)!;
};
const EMPTY: Saved[] = [];

export function useSaved() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getSnapshot,
    () => EMPTY,
  );
}

export function toggleSaved(s: Saved) {
  const all = parse(read());
  const next = all.some((x) => x.url === s.url) ? all.filter((x) => x.url !== s.url) : [s, ...all];
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
  // tells the Block Pass nudge (components/PassNudge.tsx) that a building was just saved
  if (next.length > all.length) window.dispatchEvent(new CustomEvent("listing-saved", { detail: s }));
}
