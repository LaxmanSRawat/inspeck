import Link from "next/link";
import { Suspense } from "react";
import { Art } from "@/components/brand/Art";
import { Header } from "@/components/Header";
import { SigninNotice } from "@/components/SigninNotice";
import { Pidge } from "@/components/brand/Pidge";
import { MovePrints } from "@/components/home/MovePrints";
import { NyClock } from "@/components/home/Dates";
import { memberContext } from "@/lib/bilt/member";
import { cn } from "@/lib/utils";
import { Bilt } from "@/components/brand/BiltLogo";

// One page, three looks (design/STYLES.md). Each look owns its hero; the copy and the actions are shared.
export default function Home() {
  return (
    <>
      <Suspense>
        <SigninNotice />
      </Suspense>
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

const SOURCES = ["StreetEasy listings", "Zillow listings", "HPD violations", "HPD complaints", "311 service requests", "DOB permits", "DOB complaints", "PLUTO building data"];

function NightHome() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <Header />
      <main className="relative z-10 flex flex-1 flex-col items-center gap-6 px-6 pt-14 text-center md:pt-20">
        <span className="rise flex items-center gap-2.5 rounded-full border border-line px-3.5 py-1.5 text-sm text-muted-foreground">
          <span className="pulse-dot size-2 rounded-full bg-mint" />
          Live from NYC Open Data, Zillow and StreetEasy
        </span>
        <h1 className="rise font-heading text-5xl leading-[1.02] md:text-7xl" style={{ animationDelay: "120ms" }}>
          Moving to New York?
          <br />
          <em className="text-mint">We&apos;ve got your back.</em>
        </h1>
        <p className="rise max-w-xl text-lg text-muted-foreground" style={{ animationDelay: "240ms" }}>
          We show you every listing fact-checked against city records, walk you through the building floor by floor, and take you around the block before you sign.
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

/* Toile: the Riso layout (headline left, the move as a row of plates on a timeline) printed in one cobalt ink,
   with the Roman-numeral date and the ticker of sources. */
function ToileHome() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <Header />
      <main className="flex flex-1 flex-col">
        <section className="relative isolate grid gap-8 px-6 pt-8 md:grid-cols-[1.55fr_1fr] md:items-start md:px-10 md:pt-10">
          {/* a faint engraved skyline behind the hero */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img aria-hidden alt="" src="/backgrounds/toile-hero.webp" className="toile-hero pointer-events-none absolute inset-x-0 -bottom-24 -z-10 h-[300px] w-full object-cover object-bottom" />
          <div className="relative">
            <h1 className="font-heading text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95] tracking-[-0.015em] text-mint uppercase">
              <span className="ink-in block">Moving to New York?</span>
            </h1>
            <p className="ink-in mt-2 font-heading text-[clamp(2rem,3.6vw,3.25rem)] leading-[1] italic" style={{ animationDelay: "200ms" }}>
              We&apos;ve got your back.
            </p>
            <div aria-hidden className="pointer-events-none absolute top-full left-[22%] hidden md:block">
              <Pidge pose="flying" size={96} className="fly-bob" />
            </div>
          </div>
          <div className="flex flex-col gap-5 md:pt-8">
            <p className="max-w-md text-[17px] leading-snug text-muted-foreground">
              We show you every listing fact-checked against city records, walk you through the building floor by floor, and take you around the block before you sign.
            </p>
            <MemberActionsSlot align="start" />
          </div>
        </section>
        <MovePrints look="toile" />
      </main>
      <div className="relative z-10 flex h-10 items-center overflow-hidden border-t border-line bg-background text-sm text-mint">
        <span className="relative z-10 flex h-full shrink-0 items-center gap-2 border-r border-line bg-background px-5 font-heading text-base italic">Live from NYC Open Data, Zillow and StreetEasy</span>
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
              We show you every listing fact-checked against city records, walk you through the building floor by floor, and take you around the block before you sign.
            </p>
            <MemberActionsSlot align="start" />
          </div>
        </section>
        <MovePrints look="riso" />
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-2 px-6 pb-5 font-[family-name:var(--font-data)] text-[11px] text-muted-foreground md:px-10">
        <span>Live from NYC Open Data, Zillow and StreetEasy</span>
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
    />
  );
}

function Actions({ signedIn, align }: { signedIn: boolean; align: "center" | "start" }) {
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
            Sign in with <Bilt />
            <Arrow />
          </a>
        )}
        <Link href={signedIn ? "/check" : "/search"} className="rounded-full border border-input px-6 py-3.5 transition-colors hover:border-foreground">
          {signedIn ? "Paste a listing link" : "Browse a neighborhood"}
        </Link>
      </div>
      <p className={cn("secret max-w-md text-[15px] text-pretty text-muted-foreground", align === "center" ? "text-center" : "text-left")}>
        <span className="font-heading text-base text-mint italic">Psst, a little secret:</span> pay your new place&apos;s rent through <Bilt /> and your rent starts earning you rewards.
      </p>
    </div>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="M3 8 H13 M9 4 L13 8 L9 12" />
  </svg>
);
