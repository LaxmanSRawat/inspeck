"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { PidgeSvg, type SvgPose } from "./PidgeSvg";

// Pidge the pigeon. Each pose maps to /mascot/pidge-<pose>.png (see design-assets/ASSETS.md, section 4.3).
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
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");
  const h = (size * 176) / 160;
  return (
    <span className={cn("pidge relative inline-block shrink-0", className)} style={{ width: size, height: h }}>
      {state !== "ok" && <PidgeSvg pose={FALLBACK[pose]} size={size} className="absolute inset-0" />}
      {state !== "missing" && (
        // eslint-disable-next-line @next/next/no-img-element -- tiny local PNG; we need onError to fall back
        <img
          src={`/mascot/pidge-${pose}.png`}
          alt="Pidge, a New York pigeon"
          width={size}
          height={h}
          className={cn("absolute inset-0 size-full object-contain", state === "loading" && "opacity-0")}
          onLoad={() => setState("ok")}
          onError={() => setState("missing")}
        />
      )}
    </span>
  );
}
