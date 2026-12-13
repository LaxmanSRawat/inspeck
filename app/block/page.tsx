import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Pidge } from "@/components/brand/Pidge";
import { getSession } from "@/lib/bilt/checkout";
import { diningNear } from "@/lib/bilt/member";
import { cached } from "@/lib/cache";
import { geocode } from "@/lib/opendata/geo";
import { buildReport } from "@/lib/report";
import { usd } from "@/lib/movein";
import { BlockView } from "./BlockView";
import { Bilt } from "@/components/brand/BiltLogo";

export const maxDuration = 60;

export default async function BlockPage({ searchParams }: PageProps<"/block">) {
  const sp = await searchParams;
  const url = typeof sp.url === "string" ? sp.url : null;
  if (!url) redirect("/search");
  const sessionId = typeof sp.sessionId === "string" ? sp.sessionId : null;
  const r = await buildReport(url);
  const q = `?url=${encodeURIComponent(url)}`;
  const [paid, dining] = await Promise.all([
    sessionId ? getSession(sessionId).catch(() => null) : Promise.resolve(null),
    diningNear(r.place.lat, r.place.lng),
  ]);
  const spots = (
    await Promise.all(
      dining.slice(0, 8).map(async (d) => {
        const p = await cached("places", `dining-${d.id}`, 30 * 24 * 3600_000, () => geocode(`${d.street}, New York`)).catch(() => null);
        return p ? { ...d, lng: p.lng, lat: p.lat } : null;
      }),
    )
  ).filter((x): x is NonNullable<typeof x> => !!x);

  return (
    <div className="flex h-dvh flex-col">
      <Header step="block" hrefs={{ search: `/search${q}`, report: `/report${q}`, building: `/building${q}`, sign: `/before-sign${q}`, movein: `/move-in${q}` }} />
      <main className="flex min-h-0 flex-1 flex-col gap-5 px-6 py-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            {paid?.status === "COMPLETED" ? (
              <span className="rise flex w-fit flex-wrap items-center gap-2">
                <span className="rounded-full border border-mint px-3 py-1 text-xs text-mint">
                  Move-in bundle paid with <Bilt />{paid.amounts ? ` · ${usd(paid.amounts.subtotalCents)}` : ""}
                </span>
                {paid.amounts ? (
                  <span
                    className="rounded-full border border-violet px-3 py-1 text-xs text-violet"
                    title="Estimate at about 1 point per $1. Bilt Checkout runs as a guest in this hackathon, so the points aren't credited to your Bilt account yet."
                  >
                    ≈ {Math.floor(paid.amounts.subtotalCents / 100).toLocaleString()} <Bilt /> points earned (est.)
                  </span>
                ) : null}
              </span>
            ) : paid ? (
              <span className="rise w-fit rounded-full border border-amber px-3 py-1 text-xs text-amber">
                <Bilt /> Checkout session open{paid.amounts ? ` · ${usd(paid.amounts.subtotalCents)}` : ""}, not paid yet
              </span>
            ) : null}
            <h1 className="rise font-heading text-4xl leading-tight">
              Welcome to the block, <em className="text-mint">{r.listing.street.replace(/ Street$/, " St")}</em>.
            </h1>
            <p className="text-sm text-muted-foreground"><Bilt /> Dining spots around your new place, from your <Bilt /> account.</p>
          </div>
          <div className="hidden items-end gap-2 md:flex">
            <span data-tail="right" className="say px-3.5 py-2 text-lg leading-tight">
              First stop:
              <br />
              dinner nearby.
            </span>
            <Pidge pose={paid?.status === "COMPLETED" ? "celebrate" : "map"} size={80} />
          </div>
        </div>
        <BlockView home={[r.place.lng, r.place.lat]} homeLabel={r.listing.name} spots={spots} />
      </main>
    </div>
  );
}
