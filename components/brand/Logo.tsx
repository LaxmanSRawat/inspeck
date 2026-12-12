"use client";

import { useState } from "react";

// Uses /brand/logo-mark.png once generated; until then, a stoop with a pediment (brownstone entrance).
export function Logo({ size = 22 }: { size?: number }) {
  const [png, setPng] = useState(true);
  const [shown, setShown] = useState(false);
  if (png)
    // eslint-disable-next-line @next/next/no-img-element -- needs onError to fall back
    return <img src="/brand/logo-mark.png" alt="" width={size + 6} height={size + 6} style={{ opacity: shown ? 1 : 0 }} onLoad={() => setShown(true)} onError={() => setPng(false)} />;
  return (
    <svg width={size} height={(size * 30) / 26} viewBox="0 0 26 30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 10 L13 2 L24 10 Z" />
      <rect x="3" y="10" width="20" height="12" rx="2" />
      <path d="M6 22 L5 29 M20 22 L21 29 M3 16 H23" />
    </svg>
  );
}
export const APP_NAME = "[App name]";
