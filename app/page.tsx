import Link from "next/link";
import { Suspense } from "react";
import { Art } from "@/components/brand/Art";
import { Header } from "@/components/Header";
import { Pidge } from "@/components/brand/Pidge";
import { RisoPrints } from "@/components/home/RisoPrints";
import { NyClock, RomanDate } from "@/components/home/Dates";
import { memberContext } from "@/lib/bilt/member";
import { cn } from "@/lib/utils";

// One page, three looks (design/STYLES.md). Each look owns its hero; the copy and the actions are shared.
export default function Home() {
  return (
    <>
      <div className="look-only" data-look="night">
        <NightHome />
      </div>
      <div className="look-only" data-look="toile">
        <ToileHome />
      </div>
      <div className="look-only" data-look="riso">
        <RisoHome />
      </div>
    </>
  );
}

const SOURCES = ["HPD violations", "HPD complaints", "311 service requests", "DOB permits", "DOB complaints", "PLUTO building data"];

function NightHome() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <Header />
      <main className="relative z-10 flex flex-1 flex-col items-center gap-6 px-6 pt-14 text-center md:pt-20">
        <span className="rise flex items-center gap-2.5 rounded-full border border-line px-3.5 py-1.5 text-sm text-muted-foreground">
          <span className="pulse-dot size-2 rounded-full bg-mint" />
          Live from NYC Open Data · HPD · 311 · DOB
        </span>
        <h1 className="rise font-heading text-5xl leading-[1.02] md:text-7xl" style={{ animationDelay: "120ms" }}>
          Moving to New York?
          <br />
          <em className="text-mint">We&apos;ve got your back.</em>
        </h1>
        <p className="rise max-w-xl text-lg text-muted-foreground" style={{ animationDelay: "240ms" }}>
          Every listing fact-checked against city records. See the building floor by floor, and walk the block before you sign.
        </p>
        <MemberActionsSlot />
      </main>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[36vh] mix-blend-screen">
        <Art src="/backgrounds/skyline-hero.webp" fallback="/brand/skyline.svg" className="absolute inset-0 size-full object-cover object-bottom opacity-90" />
      </div>
      <div className="absolute bottom-28 left-[6%] z-10 hidden flex-col items-start gap-2 md:flex">
        <span className="say px-3.5 py-2 text-lg leading-tight">
          First NYC lease?
          <br />
          Stick with me.
        </span>
        <Pidge pose="wave" size={92} />
      </div>
    </div>
  );
}

/* Toile: an engraved city framing a centred, capitalised statement, a Roman-numeral date, a ticker of sources. */
function ToileHome() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <Header />
      <main className="relative z-10 flex flex-1 flex-col items-center px-6 pt-10 pb-[30vh] text-center md:pt-12">
        <RomanDate className="font-heading text-lg tracking-[0.12em] text-mint" />
        <h1 className="mt-5 font-heading text-[clamp(2.75rem,6.2vw,5.25rem)] leading-[0.95] tracking-[-0.02em] text-mint uppercase">
          <span className="ink-in block">Moving to</span>
          <span className="ink-in block" style={{ animationDelay: "180ms" }}>
            New York?
          </span>
        </h1>
        <p className="ink-in mt-4 font-heading text-3xl italic md:text-4xl" style={{ animationDelay: "360ms" }}>
          We&apos;ve got your back.
        </p>
        <p className="mt-5 max-w-[34rem] text-lg text-muted-foreground">
          Every listing fact-checked against city records. See the building floor by floor, and walk the block before you sign.
        </p>
        <div className="mt-7">
          <MemberActionsSlot />
        </div>
      </main>
      <div aria-hidden className="skyline-art pointer-events-none absolute inset-x-0 bottom-10 z-0 h-[27vh]" style={{ ["--art" as string]: "url(/backgrounds/skyline-hero.webp)" }} />
      <div className="absolute bottom-24 left-[5%] z-10 hidden flex-col items-start gap-2 lg:flex">
        <span className="say px-3.5 py-2 text-lg leading-tight">
          First NYC lease?
          <br />
          Stick with me.
        </span>
        <Pidge pose="wave" size={92} />
      </div>
      <div className="relative z-10 flex h-10 items-center overflow-hidden border-t border-line bg-background text-sm text-mint">
        <span className="relative z-10 flex h-full shrink-0 items-center gap-2 border-r border-line bg-background px-5 font-heading text-base italic">Live from NYC Open Data</span>
        <div className="ticker-track flex shrink-0 whitespace-nowrap" aria-hidden>
          {[0, 1].map((k) => (
            <span key={k} className="flex shrink-0">
              {[...SOURCES, ...SOURCES].map((s, i) => (
                <span key={i} className="px-6">
                  {s}
                  <span className="pl-12 text-line-2">·</span>
                </span>
              ))}
            </span>
          ))}
        </div>
        <span className="sr-only">Sources: {SOURCES.join(", ")}</span>
      </div>
    </div>
  );
}

/* Riso: a heavy two-line headline, then the move as a row of tilted prints on a timeline. */
function RisoHome() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <Header />
      <main className="flex flex-1 flex-col">
        <section className="grid gap-8 px-6 pt-8 md:grid-cols-[1.55fr_1fr] md:items-start md:px-10 md:pt-10">
          <h1 className="font-heading text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95]">
            Moving to New York?
            <br />
            <em>We&apos;ve got</em> your back.
          </h1>
          <div className="flex flex-col gap-5 md:pt-3">
            <p className="max-w-md text-[17px] leading-snug text-muted-foreground">
              Every listing fact-checked against city records. See the building floor by floor, and walk the block before you sign.
            </p>
            <MemberActionsSlot align="start" />
          </div>
        </section>
        <RisoPrints />
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-2 px-6 pb-5 font-[family-name:var(--font-data)] text-[11px] text-muted-foreground md:px-10">
        <span>Live from NYC Open Data · HPD · 311 · DOB · PLUTO</span>
        <NyClock />
      </footer>
    </div>
  );
}

function MemberActionsSlot({ align = "center" }: { align?: "center" | "start" }) {
  return (
    <Suspense fallback={<Actions signedIn={false} align={align} />}>
      <MemberActions align={align} />
    </Suspense>
  );
}

async function MemberActions({ align }: { align: "center" | "start" }) {
  const m = await memberContext();
  return (
    <Actions
      align={align}
      signedIn={!!m}
      context={
        m
          ? `${m.tier} · ${m.points.toLocaleString()} points${m.nextTier && m.nextTierPoints ? `. A $4,000 rent paid with Bilt earns 48,000 points a year, ${Math.min(100, Math.round((48000 / m.nextTierPoints) * 100))}% of the way to ${m.nextTier.replace(" Tier", "")}.` : ""}`
          : null
      }
    />
  );
}

function Actions({ signedIn, context, align }: { signedIn: boolean; context?: string | null; align: "center" | "start" }) {
  return (
    <div className={cn("flex flex-col gap-4", align === "center" ? "items-center" : "items-start")}>
      <div className={cn("flex flex-wrap gap-3", align === "center" && "justify-center")}>
        {signedIn ? (
          <Link href="/search" className="flex items-center gap-2.5 rounded-full bg-mint px-6 py-3.5 font-semibold text-background transition hover:brightness-110 active:translate-y-px">
            Find an apartment
            <Arrow />
          </Link>
        ) : (
          <a href="/api/bilt/login" className="flex items-center gap-2.5 rounded-full bg-mint px-6 py-3.5 font-semibold text-background transition hover:brightness-110 active:translate-y-px">
            Sign in with Bilt
            <Arrow />
          </a>
        )}
        <Link href={signedIn ? "/check" : "/search"} className="rounded-full border border-input px-6 py-3.5 transition-colors hover:border-foreground">
          {signedIn ? "Paste a listing link" : "Browse a neighborhood"}
        </Link>
      </div>
      {context && (
        <p className={cn("max-w-lg text-sm text-pretty text-muted-foreground", align === "center" ? "text-center" : "text-left")}>
          <span className="mr-2 inline-block size-2 rounded-full bg-violet align-middle" aria-hidden />
          {context}
        </p>
      )}
    </div>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="M3 8 H13 M9 4 L13 8 L9 12" />
  </svg>
);
