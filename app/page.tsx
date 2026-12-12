import Link from "next/link";
import { Suspense } from "react";
import { Art } from "@/components/brand/Art";
import { Header } from "@/components/Header";
import { Pidge } from "@/components/brand/Pidge";
import { memberContext } from "@/lib/bilt/member";

export default function Home() {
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
        <Suspense fallback={<Actions signedIn={false} />}>
          <MemberActions />
        </Suspense>
      </main>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[36vh]">
        <Art src="/backgrounds/skyline-hero.webp" fallback="/brand/skyline.svg" className="absolute inset-0 size-full object-cover object-bottom opacity-90 mix-blend-screen" />
      </div>
      <div className="absolute bottom-28 left-[6%] z-10 hidden flex-col items-start gap-2 md:flex">
        <span className="rounded-2xl rounded-bl-sm bg-foreground px-3.5 py-2 font-hand text-lg leading-tight text-background">
          First NYC lease?
          <br />
          Stick with me.
        </span>
        <Pidge pose="wave" size={92} />
      </div>
    </div>
  );
}

async function MemberActions() {
  const m = await memberContext();
  return <Actions signedIn={!!m} context={m ? `${m.tier} · ${m.points.toLocaleString()} points${m.nextTier && m.nextTierPoints ? `. A $4,000 rent paid with Bilt earns 48,000 points a year, ${Math.min(100, Math.round((48000 / m.nextTierPoints) * 100))}% of the way to ${m.nextTier.replace(" Tier", "")}.` : ""}` : null} />;
}

function Actions({ signedIn, context }: { signedIn: boolean; context?: string | null }) {
  return (
    <div className="rise flex flex-col items-center gap-4" style={{ animationDelay: "360ms" }}>
      <div className="flex flex-wrap justify-center gap-3">
        {signedIn ? (
          <Link href="/search" className="flex items-center gap-2.5 rounded-full bg-mint px-6 py-3.5 font-semibold text-background hover:brightness-110">
            Find an apartment
            <Arrow />
          </Link>
        ) : (
          <a href="/api/bilt/login" className="flex items-center gap-2.5 rounded-full bg-mint px-6 py-3.5 font-semibold text-background hover:brightness-110">
            Sign in with Bilt
            <Arrow />
          </a>
        )}
        <Link href={signedIn ? "/check" : "/search"} className="rounded-full border border-input px-6 py-3.5 hover:border-foreground">
          {signedIn ? "Paste a listing link" : "Browse a neighborhood"}
        </Link>
      </div>
      {context && (
        <p className="flex max-w-xl items-center gap-2 text-sm text-muted-foreground">
          <span className="size-2 shrink-0 rounded-full bg-violet" aria-hidden />
          <span>{context}</span>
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
