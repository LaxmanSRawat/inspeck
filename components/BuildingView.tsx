"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { CityRecord } from "@/lib/opendata/building";
import { CATEGORY_LABEL, ordinal } from "@/lib/verdict";
import { cn } from "@/lib/utils";

type Floor = { floor: number; count: number; open: number };

// mint -> amber -> red by share of the worst floor
function heat(t: number) {
  const stops: [number, [number, number, number]][] = [
    [0, [79, 224, 182]],
    [0.5, [255, 200, 69]],
    [1, [255, 107, 94]],
  ];
  const i = t <= 0.5 ? 0 : 1;
  const [a, ca] = stops[i], [b, cb] = stops[i + 1];
  const k = (t - a) / (b - a);
  const c = ca.map((v, j) => Math.round(v + (cb[j] - v) * k));
  return `rgb(${c.join(",")})`;
}

function centroid(mp: GeoJSON.MultiPolygon): [number, number] {
  const ring = mp.coordinates[0][0];
  const [x, y] = ring.reduce(([sx, sy], [px, py]) => [sx + px, sy + py], [0, 0]);
  return [x / ring.length, y / ring.length];
}

export function BuildingView({
  footprint,
  center,
  floors,
  heightFt,
  records,
  unitFloor,
  unitLabel,
}: {
  footprint: GeoJSON.MultiPolygon | null;
  center: [number, number];
  floors: Floor[];
  heightFt: number | null;
  records: CityRecord[];
  unitFloor: number | null;
  unitLabel: string | null;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const top = floors.length - 1;
  // fold basement/ground (0) into floor 1 for drawing
  const bands = useMemo(() => {
    const f = floors.slice(1).map((x) => ({ ...x }));
    if (f[0]) {
      f[0].count += floors[0]?.count ?? 0;
      f[0].open += floors[0]?.open ?? 0;
    }
    return f;
  }, [floors]);
  const max = Math.max(1, ...bands.map((b) => b.count));
  const [selected, setSelected] = useState<number>(unitFloor ?? bands.reduce((a, b) => (b.count > a.count ? b : a), bands[0])?.floor ?? 1);
  const selectedRef = useRef(selected);
  const paintSelected = (m: mapboxgl.Map, f: number) => {
    if (m.getLayer("floors")) m.setPaintProperty("floors", "fill-extrusion-color", ["case", ["==", ["get", "floor"], f], "#F1EDE4", ["to-color", ["get", "color"]]]);
  };

  useEffect(() => {
    if (!el.current || map.current) return;
    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!;
    const c = footprint ? centroid(footprint) : center;
    const m = new mapboxgl.Map({
      container: el.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: c,
      zoom: 18.7,
      pitch: 56,
      bearing: -29,
      antialias: true,
      attributionControl: false,
    });
    m.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-right");
    map.current = m;
    if (process.env.NODE_ENV !== "production") (window as unknown as { __bmap: mapboxgl.Map }).__bmap = m;
    m.on("style.load", () => {
      // v3 needs explicit lights for fill-extrusion on classic styles
      m.setLights([
        { id: "ambient", type: "ambient", properties: { color: "#8C93C8", intensity: 0.55 } },
        { id: "sun", type: "directional", properties: { color: "#FFF4E0", intensity: 0.55, direction: [210, 35], "cast-shadows": false } },
      ]);
      const totalM = ((heightFt ?? top * 11) * 0.3048) || top * 3.3;
      const fh = totalM / Math.max(1, top);
      // neighbors as flat footprints, so our building stands alone in 3D
      m.addLayer({
        id: "neighbors",
        type: "line",
        source: "composite",
        "source-layer": "building",
        paint: { "line-color": "#3A3F63", "line-width": 0.8, "line-opacity": 0.8 },
      });
      if (!footprint) return;
      const features = bands.map((b) => ({
        type: "Feature" as const,
        properties: { floor: b.floor, color: heat(b.count / max), base: (b.floor - 1) * fh, top: b.floor * fh - 0.35 },
        geometry: footprint,
      }));
      m.addSource("floors", { type: "geojson", data: { type: "FeatureCollection", features } });
      m.addLayer({
        id: "floors",
        type: "fill-extrusion",
        source: "floors",
        paint: {
          "fill-extrusion-color": ["to-color", ["get", "color"]],
          "fill-extrusion-base": ["get", "base"],
          "fill-extrusion-height": ["get", "top"],
          "fill-extrusion-opacity": 1,
          "fill-extrusion-vertical-gradient": false,
        },
      });
      paintSelected(m, selectedRef.current);
      m.on("click", "floors", (e) => {
        const f = e.features?.[0]?.properties?.floor;
        if (f) setSelected(Number(f));
      });
      m.on("mouseenter", "floors", () => (m.getCanvas().style.cursor = "pointer"));
      m.on("mouseleave", "floors", () => (m.getCanvas().style.cursor = ""));
      // slow orbit until the user grabs the map
      let spinning = true;
      const spin = () => spinning && m.easeTo({ bearing: m.getBearing() + 30, duration: 6000, easing: (t) => t });
      m.on("moveend", spin);
      m.once("mousedown", () => (spinning = false));
      m.once("touchstart", () => (spinning = false));
      spin();
    });
    return () => {
      m.remove();
      map.current = null;
    };
  }, [footprint, center, bands, heightFt, max, top]);

  // highlight selected floor
  useEffect(() => {
    selectedRef.current = selected;
    if (map.current?.isStyleLoaded()) paintSelected(map.current, selected);
  }, [selected]);

  const onFloor = records.filter((r) => (selected === 1 ? r.floor === 0 || r.floor === 1 : r.floor === selected));
  const byCat = new Map<string, number>();
  for (const r of onFloor) byCat.set(r.category, (byCat.get(r.category) ?? 0) + 1);
  const cats = [...byCat.entries()].sort((a, b) => b[1] - a[1]);
  const buildingWide = records.filter((r) => r.floor == null && r.category !== "construction").length;

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="relative min-h-[460px] overflow-hidden rounded-3xl border border-line">
        <div className="absolute inset-0">
          <div ref={el} className="size-full" />
        </div>
        <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-background/80 px-3 py-1.5 text-xs text-muted-foreground">
          Fewer
          <span className="h-1.5 w-24 rounded-full" style={{ background: `linear-gradient(90deg, ${heat(0)}, ${heat(0.5)}, ${heat(1)})` }} />
          More complaints
        </div>
      </div>

      <aside className="flex flex-col gap-4">
        <ol className="flex flex-col gap-1.5" aria-label="Complaints by floor">
          {[...bands].reverse().map((b) => (
            <li key={b.floor}>
              <button
                type="button"
                onClick={() => setSelected(b.floor)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm transition-colors",
                  selected === b.floor ? "border-foreground bg-card" : "border-transparent hover:bg-card",
                )}
              >
                <span className="w-12 text-muted-foreground">F{b.floor}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                  <span className="block h-full rounded-full" style={{ width: `${(b.count / max) * 100}%`, background: heat(b.count / max) }} />
                </span>
                <span className="w-6 text-right tabular-nums">{b.count}</span>
                {unitFloor === b.floor && <span className="rounded-full bg-violet px-2 py-0.5 text-[11px] font-semibold text-background">your unit</span>}
              </button>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-3 rounded-3xl border border-line bg-card p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-heading text-2xl">
              {selected === 1 ? "Ground floor" : `${ordinal(selected)} floor`}
            </h2>
            {unitFloor === selected && <span className="text-xs text-violet">{unitLabel ?? "your unit"}</span>}
          </div>
          {cats.length ? (
            <ul className="flex flex-col gap-1.5 text-sm">
              {cats.map(([c, n]) => (
                <li key={c} className="flex justify-between">
                  <span>{CATEGORY_LABEL[c as keyof typeof CATEGORY_LABEL]}</span>
                  <span className="tabular-nums text-muted-foreground">{n}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing on record for this floor.</p>
          )}
          {onFloor[0] && (
            <p className="border-t border-line pt-3 text-[13px] text-muted-foreground">
              Latest, {onFloor[0].date}: {onFloor[0].text.toLowerCase().slice(0, 140)}
            </p>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          HPD records carry a floor. {buildingWide} more 311 and DOB records are building-wide and not shown by floor.
        </p>
      </aside>
    </div>
  );
}
