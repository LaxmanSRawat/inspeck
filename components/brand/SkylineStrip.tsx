import { Art } from "./Art";

/** Faint skyline along the bottom of inner pages (ASSETS.md G02). Night keeps the lit-window art; Toile prints it in cobalt; Riso has none. */
export function SkylineStrip() {
  return (
    <>
      <div aria-hidden className="look-only" data-look="night">
        <div className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-[140px] opacity-[0.18] mix-blend-screen">
          <Art src="/backgrounds/skyline-strip.webp" fallback="/brand/skyline.svg" className="size-full object-cover object-bottom" />
        </div>
      </div>
      <div aria-hidden className="look-only" data-look="toile">
        <div className="skyline-art pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-[140px] opacity-[0.22]" style={{ ["--art" as string]: "url(/backgrounds/skyline-strip.webp)" }} />
      </div>
    </>
  );
}
