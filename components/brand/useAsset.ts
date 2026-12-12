"use client";

import { useEffect, useState } from "react";

const known = new Map<string, boolean>();

/**
 * true once the file at `src` has loaded, false if it's missing, null while checking.
 * Probes with a detached Image on the client, so errors that fire before hydration aren't lost.
 */
export function useAsset(src: string): boolean | null {
  const [ok, setOk] = useState<boolean | null>(() => known.get(src) ?? null);
  useEffect(() => {
    if (known.has(src)) return;
    const img = new Image();
    img.onload = () => (known.set(src, true), setOk(true));
    img.onerror = () => (known.set(src, false), setOk(false));
    img.src = src;
  }, [src]);
  return known.get(src) ?? ok;
}
