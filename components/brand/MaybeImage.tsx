"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useAsset } from "./useAsset";

/** Generated art when its file exists, otherwise `fallback` (or nothing). */
export function MaybeImage({ src, alt = "", width, height, className, fallback = null }: { src: string; alt?: string; width: number; height: number; className?: string; fallback?: ReactNode }) {
  const ok = useAsset(src);
  if (!ok) return <>{fallback}</>;
  return <Image src={src} alt={alt} width={width} height={height} className={className} />;
}
