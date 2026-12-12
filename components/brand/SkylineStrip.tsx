import { Art } from "./Art";

/** Faint skyline along the bottom of inner pages (ASSETS.md G02). */
export function SkylineStrip() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-[140px] opacity-[0.18] mix-blend-screen">
      <Art src="/backgrounds/skyline-strip.webp" fallback="/brand/skyline.svg" className="size-full object-cover object-bottom" />
    </div>
  );
}
