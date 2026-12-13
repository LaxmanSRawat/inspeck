import { SkylineStrip } from "@/components/brand/SkylineStrip";
import { Header } from "@/components/Header";
import { Pidge } from "@/components/brand/Pidge";

export default function CheckPage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <SkylineStrip />
      <Header step="search" hrefs={{ search: "/search" }} />
      <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 pb-24 text-center">
        <Pidge pose="clipboard" size={96} />
        <div className="flex flex-col gap-3">
          <h1 className="font-heading text-5xl leading-tight">
            Already found a place? <em className="text-mint">Paste it.</em>
          </h1>
          <p className="text-lg text-muted-foreground">We&apos;ll check every claim in it against the building&apos;s city record.</p>
        </div>
        <form action="/report" className="flex w-full max-w-2xl items-center gap-2 rounded-full border border-input bg-card p-2 pl-6">
          <label htmlFor="url" className="sr-only">
            StreetEasy listing link
          </label>
          <input
            id="url"
            name="url"
            type="url"
            required
            placeholder="https://streeteasy.com/building/…"
            pattern="https://streeteasy\.com/.*"
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/60"
          />
          <button type="submit" data-track="paste_listing" className="rounded-full bg-mint px-6 py-3 font-semibold text-background hover:brightness-110">
            Check it
          </button>
        </form>
        <p className="text-sm text-muted-foreground">StreetEasy links work today. Zillow and Craigslist are next.</p>
      </main>
    </div>
  );
}
