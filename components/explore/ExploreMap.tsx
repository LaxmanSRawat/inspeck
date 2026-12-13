"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { CityRecord } from "@/lib/opendata/building";
import type { ScoredListing } from "@/lib/report";
import { CATEGORY_LABEL, ordinal } from "@/lib/verdict";
import { applyHeat, basemap, heat, heatCss, tokenRgb } from "@/lib/theme";
import { HeatScalePicker } from "./HeatScalePicker";

export type Focus = {
  url: string;
  lng: number;
  lat: number;
  footprint: GeoJSON.MultiPolygon | null;
  floors: { floor: number; count: number; open: number }[];
  heightFt: number | null;
  unitFloor: number | null;
  records: CityRecord[];
};

const pinColor = (s: number | null) => (s == null ? "var(--brand-paper-2)" : s >= 75 ? "var(--brand-mint)" : s >= 55 ? "var(--brand-amber)" : "var(--brand-red)");
const short = (p: number | null) => (p == null ? "–" : p >= 10000 ? `$${Math.round(p / 1000)}k` : `$${(p / 1000).toFixed(1)}k`);


function centroid(mp: GeoJSON.MultiPolygon): [number, number] {
  const ring = mp.coordinates[0][0];
  const [x, y] = ring.reduce(([sx, sy], [px, py]) => [sx + px, sy + py], [0, 0]);
  return [x / ring.length, y / ring.length];
}

/** Floor bands for the 3D view; basement/ground (0) folds into floor 1. */
/** Scale a footprint around its centre (for ledges and the cornice that stick out of the façade). */
function grow(mp: GeoJSON.MultiPolygon, c: [number, number], k: number): GeoJSON.MultiPolygon {
  return { type: "MultiPolygon", coordinates: mp.coordinates.map((p) => p.map((r) => r.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k]))) };
}

export function bandsOf(floors: Focus["floors"]) {
  const f = floors.slice(1).map((x) => ({ ...x }));
  if (f[0]) {
    f[0].count += floors[0]?.count ?? 0;
    f[0].open += floors[0]?.open ?? 0;
  }
  return f;
}

export function ExploreMap({
  center,
  listings,
  active,
  focus,
  onPick,
  onHoverPin,
}: {
  center: [number, number];
  listings: ScoredListing[];
  active: string | null;
  focus: Focus | null;
  onPick: (url: string) => void;
  onHoverPin: (url: string | null) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [ready, setReady] = useState(false);
  const [hoverFloor, setHoverFloor] = useState<number | null>(null);
  const [styleTick, setStyleTick] = useState(0);
  const pins = useRef<[string, HTMLButtonElement][]>([]);

  // repaint the building when the complaint colour scale changes
  useEffect(() => {
    applyHeat();
    const bump = () => setStyleTick((t) => t + 1);
    window.addEventListener("heatscale", bump);
    return () => window.removeEventListener("heatscale", bump);
  }, []);

  // map
  useEffect(() => {
    if (!el.current || map.current) return;
    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!;
    const m = new mapboxgl.Map({
      container: el.current,
      style: "mapbox://styles/mapbox/standard",
      config: basemap(),
      center,
      zoom: 14.7,
      pitch: 40,
      bearing: -29,
      attributionControl: false,
    });
    m.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-right");
    m.on("style.load", () => setReady(true));
    // the container width animates when the report opens; keep the canvas in step
    const ro = new ResizeObserver(() => m.resize());
    ro.observe(el.current);
    map.current = m;
    if (process.env.NODE_ENV !== "production") (window as unknown as { __emap: mapboxgl.Map }).__emap = m;
    return () => {
      ro.disconnect();
      m.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // recenter on neighborhood change (only when no report is open)
  useEffect(() => {
    if (map.current && !focus) map.current.flyTo({ center, zoom: 14.7, pitch: 40, bearing: -29, duration: 1200 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center]);

  // price pins
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const markers: mapboxgl.Marker[] = [];
    pins.current = [];
    for (const l of listings) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "area-pin";
      b.style.setProperty("--pin", pinColor(l.score));
      b.textContent = short(l.price);
      b.setAttribute("aria-label", `${l.name}, ${l.price ? "$" + l.price.toLocaleString() : "price unknown"}`);
      b.onmouseenter = () => onHoverPin(l.url);
      b.onmouseleave = () => onHoverPin(null);
      b.onclick = (e) => {
        e.stopPropagation();
        onPick(l.url);
      };
      pins.current.push([l.url, b]);
      markers.push(new mapboxgl.Marker({ element: b, anchor: "bottom" }).setLngLat([l.lng, l.lat]).addTo(m));
    }
    return () => markers.forEach((mk) => mk.remove());
  }, [listings, onPick, onHoverPin]);

  useEffect(() => {
    for (const [url, b] of pins.current) {
      b.setAttribute("data-active", String(url === active || url === focus?.url));
      // in the report view the 3D building is the focus: hide every price tag
      b.setAttribute("data-hidden", String(!!focus));
    }
  }, [active, focus, listings]);

  // 3D building for the open report
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    if (!m.isStyleLoaded()) {
      // navigating back can land here mid-load; try again once the style settles
      const again = () => setStyleTick((t) => t + 1);
      m.once("idle", again);
      return () => {
        m.off("idle", again);
      };
    }
    try {
    const clear = () => {
      for (const id of ["unit-floor", "ledges", "floors"]) if (m.getLayer(id)) m.removeLayer(id);
      for (const id of ["floors", "ledges", "unit-floor"]) if (m.getSource(id)) m.removeSource(id);
    };
    clear();
    // the panel width animates for 700ms; resize the canvas when it settles
    const settle = setTimeout(() => m.resize(), 750);
    if (!focus) {
      m.setConfigProperty("basemap", "show3dObjects", true);
      if (m.getZoom() > 16) m.flyTo({ center, zoom: 14.7, pitch: 40, bearing: -29, duration: 1600 });
      return () => clearTimeout(settle);
    }
    const c = focus.footprint ? centroid(focus.footprint) : ([focus.lng, focus.lat] as [number, number]);
    const tall = focus.floors.length > 9 ? 0.9 : focus.floors.length > 6 ? 0.4 : 0;
    m.flyTo({ center: c, zoom: 18.4 - tall, pitch: 60, bearing: -20, duration: 2200, essential: true, padding: { top: 40, bottom: 40, left: 0, right: 0 } });
    if (!focus.footprint) return;
    m.setConfigProperty("basemap", "show3dObjects", false);
    const bands = bandsOf(focus.floors);
    const top = bands.length;
    const max = Math.max(1, ...bands.map((b) => b.count));
    const fh = ((focus.heightFt ?? top * 11) * 0.3048) / Math.max(1, top);
    const body = grow(focus.footprint, c, 1.02);
    const ledge = grow(focus.footprint, c, 1.045);
    const slab = Math.min(0.45, fh * 0.12);
    m.addSource("floors", {
      type: "geojson",
      data: {
        type: "FeatureCollection",
        features: bands.map((b) => ({ type: "Feature" as const, properties: { floor: b.floor, color: heat(b.count / max), base: (b.floor - 1) * fh, top: b.floor * fh - slab }, geometry: body })),
      },
    });
    m.addLayer({
      id: "floors",
      type: "fill-extrusion",
      source: "floors",
      slot: "top",
      paint: {
        "fill-extrusion-color": ["to-color", ["get", "color"]],
        "fill-extrusion-base": ["get", "base"],
        "fill-extrusion-height": ["get", "top"],
        "fill-extrusion-opacity": 1,
        "fill-extrusion-emissive-strength": 0.6,
      },
    });
    // stone ledges between floors and a cornice on the roof
    const stone = `rgb(${tokenRgb("--brand-night-3").join(",")})`;
    m.addSource("ledges", {
      type: "geojson",
      data: {
        type: "FeatureCollection",
        features: [
          ...bands.map((b) => ({ type: "Feature" as const, properties: { base: b.floor * fh - slab, top: b.floor * fh }, geometry: body })),
          { type: "Feature" as const, properties: { base: top * fh, top: top * fh + Math.max(0.6, fh * 0.18) }, geometry: ledge },
        ],
      },
    });
    m.addLayer({
      id: "ledges",
      type: "fill-extrusion",
      source: "ledges",
      slot: "top",
      paint: { "fill-extrusion-color": stone, "fill-extrusion-base": ["get", "base"], "fill-extrusion-height": ["get", "top"], "fill-extrusion-opacity": 1, "fill-extrusion-emissive-strength": 0.6 },
    });
    const unit = bands.find((b) => b.floor === focus.unitFloor);
    let blink: ReturnType<typeof setInterval> | null = null;
    if (unit) {
      // the listing's floor: a slightly larger white shell that blinks
      const grown = grow(focus.footprint, c, 1.07);
      m.addSource("unit-floor", { type: "geojson", data: { type: "Feature", properties: {}, geometry: grown } });
      m.addLayer({
        id: "unit-floor",
        type: "fill-extrusion",
        source: "unit-floor",
        slot: "top",
        paint: { "fill-extrusion-color": `rgb(${tokenRgb("--brand-unit").join(",")})`, "fill-extrusion-base": (unit.floor - 1) * fh, "fill-extrusion-height": unit.floor * fh - 0.35, "fill-extrusion-opacity": 0.55, "fill-extrusion-emissive-strength": 1 },
      });
      let on = true;
      blink = setInterval(() => {
        on = !on;
        if (m.getLayer("unit-floor")) m.setPaintProperty("unit-floor", "fill-extrusion-opacity", on ? 0.55 : 0.08);
      }, 700);
    }
    const move = (e: mapboxgl.MapMouseEvent) => {
      const f = m.queryRenderedFeatures(e.point, { layers: ["floors"] })[0];
      const n = f ? Number(f.properties?.floor) : null;
      setHoverFloor(n);
      m.getCanvas().style.cursor = n ? "pointer" : "";
    };
    m.on("mousemove", move);
    m.on("click", move); // phones have no hover: a tap picks the floor
    return () => {
      clearTimeout(settle);
      if (blink) clearInterval(blink);
      m.off("mousemove", move);
      m.off("click", move);
    };
    } catch (e) {
      console.warn("3D view skipped:", (e as Error).message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus, ready, styleTick]);

  const floorRecs = focus && hoverFloor != null ? focus.records.filter((r) => (hoverFloor === 1 ? r.floor === 0 || r.floor === 1 : r.floor === hoverFloor)) : [];
  const cats = new Map<string, number>();
  for (const r of floorRecs) cats.set(r.category, (cats.get(r.category) ?? 0) + 1);

  return (
    <div className="relative size-full">
      <div className="absolute inset-0">
        <div ref={el} className="size-full" />
      </div>
      {focus && hoverFloor != null && (
        <div className="pointer-events-none absolute top-4 left-4 w-64 rounded-2xl border border-line bg-background/90 p-4 shadow-xl backdrop-blur">
          <div className="flex items-baseline justify-between">
            <span className="font-heading text-xl">{hoverFloor === 1 ? "Ground floor" : `${ordinal(hoverFloor)} floor`}</span>
            {hoverFloor === focus.unitFloor && <span className="text-xs text-violet">your unit</span>}
          </div>
          {cats.size ? (
            <ul className="mt-2 flex flex-col gap-1 text-sm">
              {[...cats.entries()]
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([k, n]) => (
                  <li key={k} className="flex justify-between">
                    <span>{CATEGORY_LABEL[k as keyof typeof CATEGORY_LABEL]}</span>
                    <span className="tabular-nums text-muted-foreground">{n}</span>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">Nothing on record for this floor.</p>
          )}
          {floorRecs[0] && <p className="mt-2 border-t border-line pt-2 text-xs text-muted-foreground">Latest {floorRecs[0].date}: {floorRecs[0].text.toLowerCase().slice(0, 90)}</p>}
        </div>
      )}
      {focus && (
        <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-background/80 px-3 py-1.5 text-xs text-muted-foreground">
          Fewer
          <span className="h-1.5 w-20 rounded-full" style={{ background: `linear-gradient(90deg, ${heatCss(0)}, ${heatCss(0.5)}, ${heatCss(1)})` }} />
          More complaints · tap a floor
          <HeatScalePicker />
        </div>
      )}
    </div>
  );
}
