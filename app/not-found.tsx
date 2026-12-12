import Link from "next/link";
import { Pidge } from "@/components/brand/Pidge";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <Pidge pose="confused" size={120} />
      <h1 className="font-heading text-4xl">Wrong stop.</h1>
      <p className="text-muted-foreground">This page isn&apos;t on the map.</p>
      <Link href="/" className="rounded-full bg-mint px-6 py-3 font-semibold text-background">
        Back home
      </Link>
    </main>
  );
}
