import type { Building, Category, CityRecord } from "@/lib/opendata/building";

// Deterministic claim checker: listing phrases -> checks against the city record.
// No LLM, so a verdict is never invented; every verdict cites its records.

export type Verdict = "supported" | "contradicted" | "undisclosed";

export type ClaimResult = {
  id: string;
  claim: string; // the listing's own words
  topic: string; // short label, e.g. "Heat"
  verdict: Verdict;
  summary: string; // one line, shown next to the claim
  meaning: string; // "what this means" in plain words
  evidence: CityRecord[];
};

type Check = {
  id: string;
  topic: string;
  phrases: RegExp;
  run: (b: Building, ctx: { now: Date }) => Omit<ClaimResult, "id" | "claim" | "topic">;
};

const within = (r: CityRecord, months: number, now: Date) => {
  const d = new Date(now);
  d.setMonth(d.getMonth() - months);
  return r.date >= d.toISOString().slice(0, 10);
};
const pick = (b: Building, cats: Category[], months: number, now: Date) =>
  b.records.filter((r) => cats.includes(r.category) && within(r, months, now));
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

const CHECKS: Check[] = [
  {
    id: "heat",
    topic: "Heat",
    phrases: /heat(?:ing)?(?: and hot water)? included|heat & hot water|hot water included|warm (?:apartment|unit)|central heat/i,
    run: (b, { now }) => {
      const ev = pick(b, ["heat"], 24, now);
      const open = ev.filter((r) => r.open).length;
      if (ev.length >= 3 || open > 0)
        return {
          verdict: "contradicted",
          summary: `${plural(ev.length, "heat or hot water complaint")} in the last two years${open ? `, ${open} still open` : ""}.`,
          meaning: "Heat being included in the rent only helps if it works. Tenants here have reported going without heat or hot water.",
          evidence: ev,
        };
      return {
        verdict: "supported",
        summary: ev.length ? `Only ${plural(ev.length, "heat complaint")} in two years.` : "No heat complaints in two years.",
        meaning: "The record doesn't show a heat problem in this building.",
        evidence: ev,
      };
    },
  },
  {
    id: "quiet",
    topic: "Noise",
    phrases: /don'?t hear (?:a thing|anything)|\bquiet\b|\bpeaceful\b|\btranquil\b|\bserene\b|calm block/i,
    run: (b, { now }) => {
      const ev = pick(b, ["noise"], 24, now);
      if (ev.length >= 3)
        return {
          verdict: "contradicted",
          summary: `${plural(ev.length, "noise complaint")} filed to 311 for this building in two years.`,
          meaning: "Neighbors have called the city about noise here more than once.",
          evidence: ev,
        };
      return {
        verdict: "supported",
        summary: ev.length ? `Only ${plural(ev.length, "noise complaint")} in two years.` : "No noise complaints in two years.",
        meaning: "Few or no neighbors have reported noise to the city.",
        evidence: ev,
      };
    },
  },
  {
    id: "renovated",
    topic: "Renovation",
    phrases: /(?:newly |gut[- ]|fully |recently )?renovated|brand[- ]new (?:kitchen|bath)|new construction|completely redone/i,
    run: (b, { now }) => {
      const ev = pick(b, ["construction"], 60, now);
      const real = ev.filter((r) => !/SIDEWALK|SHED|SCAFFOLD|FACADE|VAULT/i.test(r.text));
      if (real.length === 0)
        return {
          verdict: "contradicted",
          summary: "No DOB permits or job filings for interior work in five years.",
          meaning:
            "Bigger renovations need a city permit. None is on file, so the work was cosmetic, unpermitted, or older than the listing suggests.",
          evidence: ev,
        };
      return {
        verdict: "supported",
        summary: `${plural(real.length, "DOB permit or filing")} for work in five years.`,
        meaning: "There is permitted construction on record, which fits a renovation.",
        evidence: real,
      };
    },
  },
  {
    id: "pests",
    topic: "Pests",
    phrases: /pest[- ]free|no (?:pests|roaches|mice)|clean building|immaculate|spotless/i,
    run: (b, { now }) => {
      const ev = pick(b, ["pests"], 24, now);
      if (ev.length)
        return {
          verdict: "contradicted",
          summary: `${plural(ev.length, "pest record")} (roaches, mice, rats or bedbugs) in two years.`,
          meaning: "Inspectors or tenants have reported pests in this building recently.",
          evidence: ev,
        };
      return { verdict: "supported", summary: "No pest records in two years.", meaning: "Nothing on file about pests.", evidence: [] };
    },
  },
  {
    id: "elevator",
    topic: "Elevator",
    phrases: /elevator(?: building)?/i,
    run: (b, { now }) => {
      const ev = pick(b, ["elevator"], 24, now);
      if (ev.length >= 2)
        return {
          verdict: "contradicted",
          summary: `${plural(ev.length, "elevator complaint")} to DOB or 311 in two years.`,
          meaning: "There is an elevator, but people have reported it out of service or unsafe.",
          evidence: ev,
        };
      return {
        verdict: "supported",
        summary: ev.length ? "One elevator complaint in two years." : "No elevator complaints in two years.",
        meaning: "The elevator record looks fine.",
        evidence: ev,
      };
    },
  },
  {
    id: "maintained",
    topic: "Upkeep",
    phrases: /well[- ]maintained|great landlord|responsive (?:landlord|management|super)|luxury|pristine|live[- ]in super/i,
    run: (b) => {
      const open = b.records.filter((r) => r.source === "HPD violation" && r.open);
      const serious = open.filter((r) => r.severity === "C" || r.severity === "B");
      if (serious.length >= 5)
        return {
          verdict: "contradicted",
          summary: `${plural(open.length, "open HPD violation")}, ${serious.length} of them hazardous or immediately hazardous.`,
          meaning: "Open violations are repairs the city ordered that haven't been fixed yet.",
          evidence: serious,
        };
      return {
        verdict: "supported",
        summary: open.length ? `${plural(open.length, "open HPD violation")}, mostly minor.` : "No open HPD violations.",
        meaning: "The landlord has few or no unfixed city violations.",
        evidence: open,
      };
    },
  },
];

function quote(text: string, re: RegExp): string | null {
  const m = re.exec(text);
  if (!m) return null;
  // the sentence (or bullet) the phrase sits in
  const start = Math.max(...[".", "•", "\n", "!", "?"].map((c) => text.lastIndexOf(c, m.index))) + 1;
  const ends = [".", "•", "\n", "!", "?"].map((c) => text.indexOf(c, m.index + m[0].length)).filter((i) => i >= 0);
  const end = ends.length ? Math.min(...ends) : text.length;
  return text.slice(start, end).trim().replace(/^[^A-Za-z0-9"]+/, "").slice(0, 180);
}

// Problems the listing stays silent about: shown as "undisclosed" when the record is bad.
const SILENT: { id: string; topic: string; cats: Category[]; min: number; say: (n: number) => string; meaning: string }[] = [
  { id: "heat", topic: "Heat", cats: ["heat"], min: 3, say: (n) => `${plural(n, "heat or hot water complaint")} in two years.`, meaning: "The listing doesn't mention heat, but tenants have reported going without it." },
  { id: "pests", topic: "Pests", cats: ["pests"], min: 2, say: (n) => `${plural(n, "pest record")} in two years.`, meaning: "Roaches, mice, rats or bedbugs have been reported here." },
  { id: "mold", topic: "Mold and leaks", cats: ["mold", "water"], min: 3, say: (n) => `${plural(n, "mold or leak record")} in two years.`, meaning: "Water problems tend to come back, so ask what was fixed." },
  { id: "quiet", topic: "Noise", cats: ["noise"], min: 4, say: (n) => `${plural(n, "noise complaint")} to 311 in two years.`, meaning: "Neighbors call the city about noise here often." },
];

export function checkClaims(description: string, b: Building, now = new Date()): ClaimResult[] {
  const out: ClaimResult[] = [];
  for (const c of CHECKS) {
    const q = quote(description, c.phrases);
    if (!q) continue;
    out.push({ id: c.id, claim: q, topic: c.topic, ...c.run(b, { now }) });
  }
  for (const s of SILENT) {
    if (out.some((o) => o.id === s.id)) continue;
    const ev = pick(b, s.cats, 24, now);
    if (ev.length < s.min) continue;
    out.push({ id: s.id, claim: "Not mentioned in the listing", topic: s.topic, verdict: "undisclosed", summary: s.say(ev.length), meaning: s.meaning, evidence: ev });
  }
  const rank = { contradicted: 0, undisclosed: 1, supported: 2 } as const;
  return out.sort((a, b) => rank[a.verdict] - rank[b.verdict]);
}

/** 0-100 building score from recent, open and severe problems, scaled by building size. */
export function buildingScore(b: Building, now = new Date()) {
  const recent = (r: CityRecord) => within(r, 24, now);
  let penalty = 0;
  for (const r of b.records) {
    if (r.category === "construction") continue;
    let w = r.source === "HPD violation" ? (r.severity === "C" ? 3 : r.severity === "B" ? 1.5 : 0.5) : 0.6;
    if (r.category === "heat" || r.category === "pests" || r.category === "mold") w *= 1.5;
    if (r.open) w *= 1.5;
    if (!recent(r)) w *= 0.4;
    penalty += w;
  }
  const perUnit = penalty / Math.max(b.units ?? 1, 4);
  const score = Math.round(100 * Math.exp(-perUnit / 2.5));
  const grade = score >= 75 ? "Good" : score >= 55 ? "Fair" : score >= 35 ? "Poor" : "Bad";
  return { score, grade };
}
