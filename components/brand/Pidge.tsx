"use client";

import Image from "next/image";
import { mascotSrc } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { PidgeSvg, type SvgPose } from "./PidgeSvg";
import { useAsset } from "./useAsset";

// The mascot. Each pose maps to /mascot/<set>-<pose>.png for the active brand set (lib/brand.ts, design-assets/ASSETS.md).
// Until a pose's PNG exists, the placeholder line art for the closest pose shows instead.
export type PidgePose =
  | "wave"
  | "rest"
  | "look"
  | "clipboard"
  | "hardhat"
  | "box"
  | "map"
  | "pass"
  | "flying"
  | "celebrate"
  | "confused"
  | "sleep"
  | "thumbsup"
  | "avatar";

const FALLBACK: Record<PidgePose, SvgPose> = {
  wave: "wave",
  rest: "rest",
  look: "look",
  clipboard: "clipboard",
  hardhat: "hardhat",
  box: "box",
  map: "map",
  pass: "pass",
  flying: "wave",
  celebrate: "wave",
  confused: "look",
  sleep: "rest",
  thumbsup: "clipboard",
  avatar: "rest",
};

// Until a pose has its own PNG, borrow the nearest generated pose (the line-art SVG is the last resort,
// since its fixed night colors don't fit the light looks).
// Pecky redrawn as an engraving for the Toile look (design-assets/THEME-ASSETS.md T02). CSS shows these
// instead of the filtered cartoon whenever the page is in Toile with the pigeon set, so there is no flash.
// Off at Laxman's request (2026-12-13): the cartoon Pecky reads better. Add poses here to bring them back.
const TOILE_POSES = new Set<PidgePose>([]);

const NEAREST: Partial<Record<PidgePose, PidgePose>> = { flying: "wave", celebrate: "wave", confused: "look", sleep: "rest", thumbsup: "clipboard", avatar: "rest" };

export function Pidge({ pose = "wave", size = 96, className }: { pose?: PidgePose; size?: number; className?: string }) {
  const own = mascotSrc(pose);
  const near = mascotSrc(NEAREST[pose] ?? pose);
  const ownOk = useAsset(own);
  const nearOk = useAsset(near);
  const src = ownOk ? own : nearOk ? near : own;
  const png = ownOk || (ownOk === false && nearOk);
  const h = (size * 176) / 160;
  return (
    <span className={cn("pidge relative inline-block shrink-0", className)} style={{ width: size, height: h }}>
      {TOILE_POSES.has(pose) && <Image src={`/mascot/toile-${pose}.png`} alt="" width={size * 2} height={h * 2} sizes={`${size}px`} className="pidge-toile absolute inset-0 size-full object-contain" />}
      {png ? (
        <Image src={src} alt="" width={size * 2} height={h * 2} sizes={`${size}px`} className={cn("absolute inset-0 size-full object-contain", TOILE_POSES.has(pose) && "pidge-cartoon")} />
      ) : ownOk === false && nearOk === false ? (
        // only when neither pose has art: never flash the old line drawing on loading screens while we check
        <PidgeSvg pose={FALLBACK[pose]} size={size} className="absolute inset-0" />
      ) : null}
    </span>
  );
}
