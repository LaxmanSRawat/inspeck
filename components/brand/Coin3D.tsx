import type { ReactNode } from "react";

const GLYPHS: Record<"dollar" | "star" | "dining", ReactNode> = {
  dollar: <text x="20" y="27.5" textAnchor="middle" fontSize="22" fontWeight="700" fill="currentColor" fontFamily="var(--font-heading)">$</text>,
  star: <path d="M20 8.5 L23.3 15.6 L31 16.4 L25.2 21.6 L26.9 29.2 L20 25.2 L13.1 29.2 L14.8 21.6 L9 16.4 L16.7 15.6 Z" fill="currentColor" />,
  dining: (
    <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M15 9 V31 M12 9 V15.5 C12 17.5 18 17.5 18 15.5 V9" />
      <path d="M26 31 V9 C22.5 11 22 17 26 19" />
    </g>
  ),
};

/**
 * A slowly turning 3D coin (pure CSS): a stack of discs gives it an edge, the faces carry the glyph.
 * Colours come from the look (ink on paper in Toile). Still under prefers-reduced-motion.
 */
export function Coin3D({ glyph, size = 56 }: { glyph: keyof typeof GLYPHS; size?: number }) {
  const layers = 7;
  return (
    <span aria-hidden className="coin3d" style={{ width: size, height: size }}>
      <span className="coin3d-spin">
        {Array.from({ length: layers }, (_, i) => (
          <span key={i} className="coin3d-edge" style={{ transform: `translateZ(${(i - (layers - 1) / 2) * 1.2}px)` }} />
        ))}
        {[0, 1].map((back) => (
          <span key={back} className="coin3d-face" style={{ transform: `translateZ(${back ? -4.2 : 4.2}px)${back ? " rotateY(180deg)" : ""}` }}>
            <svg viewBox="0 0 40 40" className="size-full">
              <circle cx="20" cy="20" r="16.5" fill="none" stroke="currentColor" strokeWidth="1" opacity=".5" />
              {GLYPHS[glyph]}
            </svg>
          </span>
        ))}
      </span>
    </span>
  );
}
