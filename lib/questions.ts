import type { ClaimResult } from "@/lib/claims";
import type { Building } from "@/lib/opendata/building";
import { ordinal } from "@/lib/verdict";

export type Question = { source: string; text: string };

const SRC = (c: ClaimResult) => [...new Set(c.evidence.map((e) => (e.source.startsWith("HPD") ? "HPD" : e.source.startsWith("DOB") ? "DOB" : "311")))].join(" · ") || "Record";

/** Broker questions written from the building's own record (templates, no LLM, every number cited). */
export function brokerQuestions(claims: ClaimResult[], b: Building, unitFloor: number | null): Question[] {
  const out: Question[] = [];
  for (const c of claims) {
    if (c.verdict === "supported") continue;
    const n = c.evidence.length;
    const onFloor = unitFloor ? c.evidence.filter((e) => e.floor === unitFloor).length : 0;
    const latest = c.evidence[0]?.date;
    const floorNote = onFloor ? `, ${onFloor} of them on the ${ordinal(unitFloor!)} floor` : "";
    let text: string;
    switch (c.id) {
      case "heat":
        text = `The city has ${n} heat or hot water complaints for this building in two years${floorNote}, the latest on ${latest}. What was fixed, and can a heat guarantee go in the lease?`;
        break;
      case "quiet":
        text = `The listing says it's quiet, but 311 logged ${n} noise complaints here in two years. Which units do they come from, and is there one facing the back?`;
        break;
      case "renovated":
        text = `The listing says renovated, but there's no DOB permit for interior work in five years. What exactly was done, and by whom?`;
        break;
      case "pests":
        text = `There are ${n} pest records for this building in two years${floorNote}. When was the last extermination, and how often is it scheduled?`;
        break;
      case "mold":
        text = `The record shows ${n} leak or mold reports in two years${floorNote}. Were the sources fixed, or just the ceilings repainted?`;
        break;
      case "elevator":
        text = `${n} elevator complaints were filed in two years. How often is it out of service, and for how long?`;
        break;
      case "maintained":
        text = `This building has ${b.records.filter((r) => r.source === "HPD violation" && r.open).length} open HPD violations. Which will be fixed before move-in, and can that be written into the lease?`;
        break;
      default:
        text = `${c.summary} What's the plan for it?`;
    }
    out.push({ source: SRC(c), text });
  }
  return out.slice(0, 4);
}
