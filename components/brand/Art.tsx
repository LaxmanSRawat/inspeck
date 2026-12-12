"use client";

import { useState } from "react";

/** Shows generated art from /public when it exists, else the placeholder (see design-assets/ASSETS.md). */
export function Art({ src, fallback, alt = "", className, style }: { src: string; fallback: string; alt?: string; className?: string; style?: React.CSSProperties }) {
  const [url, setUrl] = useState(src);
  // eslint-disable-next-line @next/next/no-img-element -- needs onError to fall back to the placeholder
  return <img src={url} alt={alt} className={className} style={style} onError={() => url !== fallback && setUrl(fallback)} />;
}
