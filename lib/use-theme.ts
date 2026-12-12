"use client";

import { useSyncExternalStore } from "react";
import { currentTheme, type Theme } from "./theme";

/** Read a browser-only value after hydration without a setState-in-effect (server sees `fallback`). */
const noop = () => () => {};
export function useClientValue<T>(get: () => T, fallback: T): T {
  return useSyncExternalStore(noop, get, () => fallback);
}
export const useTheme = () => useClientValue<Theme | null>(currentTheme, null);
