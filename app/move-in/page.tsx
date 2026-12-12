import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { diningNear, memberContext } from "@/lib/bilt/member";
import { buildReport, hintFor, isZillow } from "@/lib/report";
import { MoveInFlow } from "./MoveInFlow";

export const maxDuration = 60;

export default async function MoveInPage({ searchParams }: PageProps<"/move-in">) {
  const sp = await searchParams;
  const url = typeof sp.url === "string" ? sp.url.split("?")[0] : null;
  if (!url) redirect("/search");
  const [r, hint, member] = await Promise.all([buildReport(url), hintFor(url), memberContext()]);
  const dining = member ? await diningNear(r.place.lat, r.place.lng) : [];
  const q = `?url=${encodeURIComponent(url)}`;
  const rent = r.listing.price;
  const points = rent ? Math.min(rent * 12, 100000) : null;
  const perks = [
    {
      title: "Points on rent",
      value: points ? `${points.toLocaleString()} pts` : "1 pt / $1",
      note: rent ? `a year on $${rent.toLocaleString()}/mo rent paid through Bilt` : "on every dollar of rent paid through Bilt",
    },
    member?.nextTier && member.nextTierPoints && points
      ? {
          title: "Your status",
          value: `${Math.min(100, Math.round(((member.points + points) / member.nextTierPoints) * 100))}% to ${member.nextTier.replace(" Tier", "")}`,
          note: `You're ${member.tier} today with ${member.points.toLocaleString()} points. A year of rent here gets you most of the way.`,
        }
      : { title: "Your status", value: "Blue → Silver", note: "Rent counts toward Bilt status, which unlocks better point transfers and perks." },
    dining.length
      ? { title: "Dining on your block", value: `${dining.length} spots`, note: `Bilt Dining partners within walking distance, like ${dining.slice(0, 2).map((d) => d.name).join(" and ")}.` }
      : { title: "Dining on your block", value: "Bilt Dining", note: "Earn extra points at partner restaurants around your new place." },
  ];
  return (
    <div className="flex min-h-dvh flex-col">
      <Header step="movein" hrefs={{ search: `/search${q}` }} />
      <main className="flex flex-1 flex-col gap-8 px-6 py-10 md:px-10">
        <MoveInFlow listingUrl={url} listingName={r.listing.name} sourceName={hint?.sources?.[0]?.name ?? (isZillow(url) ? "Zillow" : "StreetEasy")} beds={hint?.beds ?? null} perks={perks} />
      </main>
    </div>
  );
}
