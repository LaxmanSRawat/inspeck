import { Suspense } from "react";
import { AppHeader, SignInLink, type Step } from "@/components/AppHeader";
import { MemberChip } from "@/components/MemberChip";

/** Server header: AppHeader plus the signed-in Bilt member chip. */
export function Header(props: { step?: Step; hrefs?: Partial<Record<Step, string>> }) {
  return (
    <AppHeader
      {...props}
      right={
        <Suspense fallback={<SignInLink />}>
          <MemberChip />
        </Suspense>
      }
    />
  );
}
