import { SkylineStrip } from "@/components/brand/SkylineStrip";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { diningNear, memberContext } from "@/lib/bilt/member";
import { buildReport, hintFor, isZillow } from "@/lib/report";
import { ordinal } from "@/lib/verdict";
import { MoveInFlow, type Reason } from "./MoveInFlow";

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
  // Why move in through us: each reason comes from this building's record
  const recent = (cats: string[]) => {
    const cut = new Date();
    cut.setFullYear(cut.getFullYear() - 2);
    return r.building.records.filter((x) => cats.includes(x.category) && x.date >= cut.toISOString().slice(0, 10)).length;
  };
  const pests = recent(["pests"]);
  const water = recent(["water", "mold"]);
  const elevatorIssues = recent(["elevator"]);
  const unit = r.listing.floor;
  const reasons: Reason[] = [
    {
      title: "Movers who know the building",
      body: `We tell the movers it's a ${r.building.floors}-story building${unit ? ` and your unit is on the ${ordinal(unit)} floor` : ""}${elevatorIssues ? `, and that the elevator has ${elevatorIssues} complaints on record, so plan for stairs` : ""}, so they show up with the right crew and gear.`,
    },
    {
      title: water ? "Insurance that fits this building's record" : "Renters insurance from day one",
      body: water
        ? `This building has ${water} leak or mold reports in two years. Renters insurance covers your things if water comes through the ceiling.`
        : "Most landlords ask for it before you get the keys. It's ready to go with your move-in date.",
    },
    {
      title: pests ? "A deep clean before your boxes arrive" : "Move into a clean apartment",
      body: pests
        ? `There are ${pests} pest records here in two years. A move-in deep clean, before anything is unpacked, is the cheapest prevention.`
        : "A deep clean before the boxes arrive, so you start fresh.",
    },
    {
      title: "One checkout, through Bilt",
      body: "Movers, cleaning, insurance and a lock change in one payment with Bilt Checkout, instead of five vendors and five invoices.",
    },
  ];
  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <SkylineStrip />
      <Header step="movein" hrefs={{ search: `/search${q}` }} />
      <main className="flex flex-1 flex-col gap-8 px-6 py-10 md:px-10">
        <MoveInFlow listingUrl={url} listingName={r.listing.name} sourceName={hint?.sources?.[0]?.name ?? (isZillow(url) ? "Zillow" : "StreetEasy")} beds={hint?.beds ?? null} perks={perks} reasons={reasons} home={{ lat: r.place.lat, lng: r.place.lng }} why={{ ...(pests ? { "deep-clean": `${pests} pest records here in two years` } : {}), ...(water ? { "renters-ins": `${water} leak or mold reports in two years` } : {}) }} />
      </main>
    </div>
  );
}
