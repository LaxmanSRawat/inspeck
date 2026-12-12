"use client";

import { logoSrc } from "@/lib/brand";
import { useAsset } from "./useAsset";

// Uses /brand/logo-mark.png once generated; until then, a stoop with a pediment (brownstone entrance).
export function Logo({ size = 22 }: { size?: number }) {
  const png = useAsset(logoSrc());
  if (png)
    // eslint-disable-next-line @next/next/no-img-element -- local art
    return <img src={logoSrc()} alt="" width={size + 6} height={size + 6} />;
  return (
    <svg width={size} height={(size * 30) / 26} viewBox="0 0 26 30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 10 L13 2 L24 10 Z" />
      <rect x="3" y="10" width="20" height="12" rx="2" />
      <path d="M6 22 L5 29 M20 22 L21 29 M3 16 H23" />
    </svg>
  );
}
export const APP_NAME = "[App name]";
