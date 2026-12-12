import { memberContext } from "@/lib/bilt/member";
import { SignInLink } from "@/components/AppHeader";

export async function MemberChip() {
  const m = await memberContext();
  if (!m) return <SignInLink />;
  return (
    <span className="flex items-center gap-2 rounded-full border border-line py-1.5 pr-3 pl-1.5 text-[13px] text-muted-foreground" title={`${m.points.toLocaleString()} Bilt points`}>
      <span className="flex size-6 items-center justify-center rounded-full bg-violet text-xs font-semibold text-background">B</span>
      {m.tier} · {m.points.toLocaleString()} pts
    </span>
  );
}
