import "server-only";

export const DATASETS = {
  hpdViolations: "wvxf-dwi5",
  hpdComplaints: "ygpa-z7cr",
  sr311: "erm2-nwe9",
  dobPermits: "ipu4-2q9a",
  dobNowFilings: "w9ak-ipjd",
  dobComplaints: "eabe-havv",
  pluto: "64uk-42ks",
  footprints: "5zhs-2jue",
} as const;

export async function soql<T = Record<string, string>>(
  dataset: string,
  params: Record<string, string | number>,
): Promise<T[]> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  const headers: Record<string, string> = { accept: "application/json" };
  if (process.env.SOCRATA_APP_TOKEN) headers["X-App-Token"] = process.env.SOCRATA_APP_TOKEN;
  let r = await fetch(`https://data.cityofnewyork.us/resource/${dataset}.json?${qs}`, { headers });
  for (let i = 1; i <= 3 && (r.status === 429 || r.status >= 500); i++) {
    await new Promise((res) => setTimeout(res, 600 * i));
    r = await fetch(`https://data.cityofnewyork.us/resource/${dataset}.json?${qs}`, { headers });
  }
  if (!r.ok) throw new Error(`Open Data ${dataset} ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

export const datasetUrl = (dataset: string) => `https://data.cityofnewyork.us/d/${dataset}`;
