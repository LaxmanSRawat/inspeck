"use client";

import Link from "next/link";
import { Pidge } from "@/components/brand/Pidge";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <Pidge pose="look" size={120} />
      <h1 className="font-heading text-4xl">The city records are being slow.</h1>
      <p className="max-w-md text-muted-foreground">{error.message || "Something went wrong while checking this."} Give it another try in a moment.</p>
      <div className="flex gap-3">
        <button type="button" onClick={reset} className="rounded-full bg-mint px-6 py-3 font-semibold text-background">
          Try again
        </button>
        <Link href="/search" className="rounded-full border border-input px-6 py-3">
          Browse a neighborhood
        </Link>
      </div>
    </main>
  );
}
