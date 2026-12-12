import "server-only";
import { cached } from "@/lib/cache";
import { DATASETS, datasetUrl, soql } from "./socrata";

export type Category =
  | "heat"
  | "pests"
  | "water"
  | "mold"
  | "noise"
  | "elevator"
  | "safety"
  | "construction"
  | "maintenance"
  | "other";

export type CityRecord = {
  id: string;
  source: "HPD violation" | "HPD complaint" | "311" | "DOB permit" | "DOB filing" | "DOB complaint";
  category: Category;
  date: string; // ISO date
  floor: number | null; // 0 = ground/basement-level, null = building-wide/unknown
  apartment: string | null;
  open: boolean;
  severity?: "A" | "B" | "C";
  text: string;
  url: string;
};

export type Building = {
  bbl: string;
  bin: string;
  address: string;
  floors: number;
  yearBuilt: number | null;
  units: number | null;
  heightFt: number | null;
  footprint: GeoJSON.MultiPolygon | null;
  records: CityRecord[];
  fetchedAt: string;
};

const YEARS_BACK = 5;
const since = (years: number) => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - years);
  return d.toISOString().slice(0, 10);
};
const usDate = (s?: string) => {
  // DOB "MM/DD/YYYY" -> ISO
  const m = s?.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  return m ? `${m[3]}-${m[1]}-${m[2]}` : (s ?? "").slice(0, 10);
};

/** Pull a floor number out of an apartment like "4B", "12F", "PH". */
export function floorFromApt(apt?: string | null): number | null {
  if (!apt) return null;
  const a = apt.toUpperCase().replace(/^APT\.?\s*/, "").trim();
  if (/^(BSMT|BASEMENT|B|CELLAR|GRD|GROUND|STORE)/.test(a)) return 0;
  const m = a.match(/^(\d{1,2})(?:[A-Z]|$)/) ?? a.match(/^(\d)\d{2}$/); // "4B", "12", "402"
  return m ? Number(m[1]) : null;
}

const RULES: [RegExp, Category][] = [
  [/HEAT|HOT WATER|BOILER/i, "heat"],
  [/ROACH|MICE|RODENT|RAT|PEST|BEDBUG|BED BUG|VERMIN/i, "pests"],
  [/MOLD/i, "mold"],
  [/LEAK|WATER SUPPLY|PLUMBING|DRIP|FAUCET|FLOOD/i, "water"],
  [/NOISE/i, "noise"],
  [/ELEVATOR|ELEVR/i, "elevator"],
  [/FIRE|SMOKE|CARBON MONOXIDE|DETECTOR|EGRESS|LEAD|GAS|ELECTRIC|SELF-CLOSING|WINDOW GUARD/i, "safety"],
  [/PLASTER|PAINT|DOOR|WINDOW|FLOOR|CEILING|WALL|TILE|UNSANITARY|GARBAGE|DIRTY/i, "maintenance"],
];
export function categorize(text: string): Category {
  for (const [re, c] of RULES) if (re.test(text)) return c;
  return "other";
}

async function fetchBuilding(bbl: string, bin: string): Promise<Building> {
  const from = since(YEARS_BACK);
  const [pluto, foot, viol, comp, sr, permits, filings, dobc] = await Promise.all([
    soql(DATASETS.pluto, { $select: "address,numfloors,yearbuilt,unitsres", $where: `bbl=${bbl}`, $limit: 1 }),
    soql<{ the_geom: GeoJSON.MultiPolygon; height_roof?: string }>(DATASETS.footprints, {
      $select: "the_geom,height_roof",
      $where: `bin='${bin}'`,
      $limit: 1,
    }),
    soql(DATASETS.hpdViolations, {
      $select: "violationid,story,apartment,class,novdescription,inspectiondate,violationstatus",
      $where: `bbl='${bbl}' AND (inspectiondate >= '${from}' OR violationstatus='Open')`,
      $order: "inspectiondate DESC",
      $limit: 2000,
    }),
    soql(DATASETS.hpdComplaints, {
      $select: "problem_id,apartment,major_category,minor_category,problem_code,received_date,problem_status",
      $where: `bbl='${bbl}' AND received_date >= '${from}'`,
      $order: "received_date DESC",
      $limit: 2000,
    }),
    soql(DATASETS.sr311, {
      $select: "unique_key,complaint_type,descriptor,created_date,status,incident_address",
      $where: `bbl='${bbl}' AND created_date >= '${from}'`,
      $order: "created_date DESC",
      $limit: 2000,
    }),
    soql(DATASETS.dobPermits, {
      $select: "job__,job_type,work_type,permit_type,issuance_date,permit_status",
      $where: `bin__='${bin}'`,
      $limit: 1000,
    }),
    soql(DATASETS.dobNowFilings, {
      $select: "job_filing_number,job_type,job_description,work_on_floor,filing_date,filing_status",
      $where: `bin='${bin}' AND filing_date >= '${from}'`,
      $limit: 500,
    }),
    soql(DATASETS.dobComplaints, {
      $select: "complaint_number,complaint_category,unit,date_entered,status",
      $where: `bin='${bin}'`,
      $limit: 1000,
    }),
  ]);

  const records: CityRecord[] = [];
  for (const v of viol)
    records.push({
      id: `hpdv-${v.violationid}`,
      source: "HPD violation",
      category: categorize(v.novdescription ?? ""),
      date: (v.inspectiondate ?? "").slice(0, 10),
      floor: v.story != null && v.story !== "" && !isNaN(Number(v.story)) ? Number(v.story) : floorFromApt(v.apartment),
      apartment: v.apartment ?? null,
      open: v.violationstatus === "Open",
      severity: (v.class as "A" | "B" | "C") ?? undefined,
      text: (v.novdescription ?? "").replace(/^§\s*[\d\-, ]+ADM CODE\s*/i, ""),
      url: datasetUrl(DATASETS.hpdViolations),
    });
  for (const c of comp)
    records.push({
      id: `hpdc-${c.problem_id}`,
      source: "HPD complaint",
      category: categorize(`${c.major_category} ${c.minor_category} ${c.problem_code}`),
      date: (c.received_date ?? "").slice(0, 10),
      floor: floorFromApt(c.apartment === "BLDG" ? null : c.apartment),
      apartment: c.apartment === "BLDG" ? null : (c.apartment ?? null),
      open: c.problem_status === "OPEN",
      text: [c.major_category, c.minor_category, c.problem_code].filter(Boolean).join(" · "),
      url: datasetUrl(DATASETS.hpdComplaints),
    });
  for (const s of sr)
    records.push({
      id: `311-${s.unique_key}`,
      source: "311",
      category: categorize(`${s.complaint_type} ${s.descriptor}`),
      date: (s.created_date ?? "").slice(0, 10),
      floor: null,
      apartment: null,
      open: s.status !== "Closed",
      text: [s.complaint_type, s.descriptor].filter(Boolean).join(" · "),
      url: datasetUrl(DATASETS.sr311),
    });
  for (const p of permits) {
    const date = usDate(p.issuance_date);
    if (date < from) continue;
    records.push({
      id: `dobp-${p.job__}-${p.permit_type}-${date}`,
      source: "DOB permit",
      category: "construction",
      date,
      floor: null,
      apartment: null,
      open: false,
      text: `Permit ${p.job_type ?? ""} ${p.work_type ?? ""} ${p.permit_type ?? ""}`.trim(),
      url: datasetUrl(DATASETS.dobPermits),
    });
  }
  for (const f of filings)
    records.push({
      id: `dobn-${f.job_filing_number}`,
      source: "DOB filing",
      category: "construction",
      date: (f.filing_date ?? "").slice(0, 10),
      floor: null,
      apartment: null,
      open: false,
      text: `${f.job_type ?? ""}: ${(f.job_description ?? "").trim()}${f.work_on_floor ? ` (${f.work_on_floor})` : ""}`,
      url: datasetUrl(DATASETS.dobNowFilings),
    });
  for (const d of dobc) {
    const date = usDate(d.date_entered);
    if (date < from) continue;
    records.push({
      id: `dobc-${d.complaint_number}`,
      source: "DOB complaint",
      category: d.unit === "ELEVR" ? "elevator" : categorize(d.complaint_category ?? ""),
      date,
      floor: null,
      apartment: null,
      open: d.status !== "CLOSED",
      text: `DOB complaint category ${d.complaint_category} (${d.unit ?? ""})`,
      url: datasetUrl(DATASETS.dobComplaints),
    });
  }
  records.sort((a, b) => (a.date < b.date ? 1 : -1));

  const p = pluto[0] ?? {};
  const floors = Math.max(1, Math.round(Number(p.numfloors) || 0) || Math.max(1, ...records.map((r) => r.floor ?? 0)));
  return {
    bbl,
    bin,
    address: p.address ?? "",
    floors,
    yearBuilt: Number(p.yearbuilt) || null,
    units: Number(p.unitsres) || null,
    heightFt: Number(foot[0]?.height_roof) || null,
    footprint: foot[0]?.the_geom ?? null,
    records,
    fetchedAt: new Date().toISOString(),
  };
}

export function getBuilding(bbl: string, bin: string) {
  return cached("buildings", `${bbl}-${bin}`, 24 * 3600_000, () => fetchBuilding(bbl, bin));
}

/** Records per floor, for the 3D heat bands. */
export function floorCounts(b: Building) {
  const out = Array.from({ length: b.floors + 1 }, (_, floor) => ({ floor, count: 0, open: 0 }));
  for (const r of b.records) {
    if (r.floor == null || r.floor > b.floors) continue;
    out[r.floor].count++;
    if (r.open) out[r.floor].open++;
  }
  return out;
}
