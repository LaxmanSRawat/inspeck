"use client";

import { useAsset } from "./useAsset";

/** Shows generated art from /public when it exists, else the placeholder (see design-assets/ASSETS.md). */
export function Art({ src, fallback, alt = "", className, style }: { src: string; fallback: string; alt?: string; className?: string; style?: React.CSSProperties }) {
  const ok = useAsset(src);
  if (ok === null) return null;
  // eslint-disable-next-line @next/next/no-img-element -- local art, either file
  return <img src={ok ? src : fallback} alt={alt} className={className} style={style} />;
}
