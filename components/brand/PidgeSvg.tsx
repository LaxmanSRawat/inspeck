// Pidge the pigeon, placeholder line art from the Draft 2 mockups.
// Final mascot art comes later from image generation; keep the same pose names.

export type SvgPose = "rest" | "wave" | "look" | "clipboard" | "hardhat" | "box" | "map" | "pass";

const POSES: Record<SvgPose, React.ReactNode> = {
  rest: (
    <>
      <path d="M48 104 Q42 132 66 146 Q70 124 60 104"/><path d="M112 104 Q118 132 94 146 Q90 124 100 104"/>
    </>
  ),
  wave: (
    <>
      <path d="M48 104 Q42 132 66 146 Q70 124 60 104"/><path d="M118 104 Q150 84 148 52 Q136 54 132 66 Q130 58 124 62 Q126 82 110 98" fill="#171B33"/><path d="M144 40 Q152 44 154 52 M138 32 Q152 34 160 46" stroke="#FFC845" strokeWidth="2"/>
    </>
  ),
  look: (
    <>
      <path d="M48 104 Q42 132 66 146 Q70 124 60 104"/><path d="M120 126 L102 148" strokeWidth="5"/><circle cx="130" cy="112" r="18" fill="#0F1226" stroke="#4FE0B6" strokeWidth="4"/><path d="M122 106 Q126 100 134 100" stroke="#4FE0B6" strokeWidth="2" opacity=".7"/><path d="M112 110 Q118 126 104 140" fill="#171B33"/>
    </>
  ),
  clipboard: (
    <>
      <path d="M48 104 Q42 132 66 146 Q70 124 60 104"/><rect x="98" y="96" width="44" height="56" rx="5" fill="#0F1226"/><rect x="110" y="90" width="20" height="10" rx="3" fill="#FFC845" stroke="#FFC845"/><path d="M106 114 l4 4 l7 -8 M122 114 H134 M106 130 l4 4 l7 -8 M122 130 H134" strokeWidth="2.4"/><path d="M106 144 l8 -6 M106 138 l8 6" stroke="#FF7A66" strokeWidth="2.4"/><path d="M122 141 H134" strokeWidth="2.4"/>
    </>
  ),
  hardhat: (
    <>
      <path d="M48 104 Q42 132 66 146 Q70 124 60 104"/><path d="M112 104 Q118 132 94 146 Q90 124 100 104"/><path d="M56 40 Q82 6 110 40 Z" fill="#FFC845" stroke="#FFC845"/><path d="M48 42 H118" stroke="#FFC845" strokeWidth="5"/><path d="M82 14 V38" stroke="#0F1226" strokeWidth="2.5"/>
    </>
  ),
  box: (
    <>
      <rect x="44" y="110" width="76" height="50" rx="3" fill="#D9B98C" stroke="#D9B98C"/><path d="M44 110 L82 124 L120 110" stroke="#0F1226" strokeWidth="2"/><path d="M70 120 V160" stroke="#0F1226" strokeWidth="2" opacity=".5"/><path d="M40 114 Q36 100 52 104 M124 114 Q128 100 112 104" fill="#171B33"/><path d="M78 140 h12 M78 146 h8" stroke="#0F1226" strokeWidth="2"/>
    </>
  ),
  map: (
    <>
      <path d="M38 112 L62 104 L86 112 L112 104 L112 146 L86 154 L62 146 L38 154 Z" fill="#0F1226"/><path d="M62 104 V146 M86 112 V154" strokeWidth="2" opacity=".6"/><path d="M46 132 Q60 120 72 130 T100 122" stroke="#4FE0B6" strokeWidth="2.4" strokeDasharray="4 4"/><circle cx="100" cy="122" r="4" fill="#FF7A66" stroke="#FF7A66"/>
    </>
  ),
  pass: (
    <>
      <path d="M48 104 Q42 132 66 146 Q70 124 60 104"/><g transform="rotate(-12 124 118)"><rect x="98" y="100" width="54" height="36" rx="5" fill="#4FE0B6" stroke="#4FE0B6"/><path d="M106 110 H128 M106 118 H120" stroke="#0F1226" strokeWidth="2.4"/><circle cx="140" cy="124" r="5" stroke="#0F1226" strokeWidth="2.4"/></g><path d="M112 104 Q112 126 98 134" fill="#171B33"/>
    </>
  ),
};

/** Placeholder line-art Pidge, used until the generated PNG for a pose exists. */
export function PidgeSvg({ pose = "wave", size = 96, className }: { pose?: SvgPose; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 160 176"
      width={size}
      height={(size * 176) / 160}
      role="img"
      aria-label="Pidge, a New York pigeon"
      className={className}
      style={{ overflow: "visible" }}
      fill="none"
      stroke="#F1EDE4"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M34 128 L14 150 L36 146" fill="#171B33"/>
<ellipse cx="80" cy="116" rx="48" ry="46" fill="#171B33"/>
<path d="M58 132 Q78 150 104 136" strokeWidth="2" opacity=".5"/>
<path d="M60 140 Q80 156 100 146" strokeWidth="2" opacity=".35"/>
<circle cx="82" cy="56" r="28" fill="#171B33"/>
<path d="M58 72 Q82 92 106 72" stroke="#4FE0B6" strokeWidth="5"/>
<path d="M56 78 Q82 98 108 78" stroke="#8B7BFF" strokeWidth="3" opacity=".9"/>
<circle cx="92" cy="52" r="6" fill="#F1EDE4" stroke="none"/>
<circle cx="94" cy="51" r="2.6" fill="#0F1226" stroke="none"/>
<path d="M108 56 L124 61 L108 66" fill="#FFC845" stroke="#FFC845"/>
<path d="M66 162 V172 M62 172 H72 M92 162 V172 M88 172 H98" stroke="#FFC845"/>
      {POSES[pose]}
    </svg>
  );
}
