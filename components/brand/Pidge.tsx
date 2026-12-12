"use client";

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

export function Pidge({ pose = "wave", size = 96, className }: { pose?: PidgePose; size?: number; className?: string }) {
  const src = mascotSrc(pose);
  const png = useAsset(src);
  const h = (size * 176) / 160;
  return (
    <span className={cn("pidge relative inline-block shrink-0", className)} style={{ width: size, height: h }}>
      {png ? (
        // eslint-disable-next-line @next/next/no-img-element -- local art
        <img src={src} alt="" width={size} height={h} className="absolute inset-0 size-full object-contain" />
      ) : (
        <PidgeSvg pose={FALLBACK[pose]} size={size} className="absolute inset-0" />
      )}
    </span>
  );
}
