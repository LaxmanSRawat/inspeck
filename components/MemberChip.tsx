import { memberContext } from "@/lib/bilt/member";
import { SignInLink } from "@/components/AppHeader";
import { Bilt, BiltLogo } from "@/components/brand/BiltLogo";

/** Header: "Sign in with Bilt", or the signed-in member's tier and points with a sign-out menu. */
export async function MemberChip() {
  const m = await memberContext();
  if (!m) return <SignInLink />;
  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-line py-1.5 pl-1.5 text-[13px] text-muted-foreground hover:text-foreground sm:pr-3 [&::-webkit-details-marker]:hidden">
        <BiltLogo variant="mark" className="size-6 text-foreground" />
        <span className="hidden whitespace-nowrap sm:inline">
          {m.tier.replace(" Tier", "")} · {m.points.toLocaleString()} pts
        </span>
      </summary>
      <div className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-line bg-popover p-4 text-sm shadow-xl">
        <p className="font-semibold">Signed in with <Bilt /></p>
        <p className="mt-1 text-muted-foreground">
          {m.tier} · {m.points.toLocaleString()} points
          {m.nextTier && m.nextTierPoints ? ` · ${Math.max(0, m.nextTierPoints - m.points).toLocaleString()} to ${m.nextTier.replace(" Tier", "")}` : ""}
        </p>
        <form action="/api/bilt/logout" method="post" className="mt-3">
          <button type="submit" className="w-full rounded-full border border-input py-2 hover:border-foreground">
            Sign out
          </button>
        </form>
      </div>
    </details>
  );
}
