"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

export type BlockPin = { id: string; name: string; lng: number; lat: number; kind: "dining" | "home" };

/** S7: starts at the building, then pulls the camera back to the block. */
export function BlockMap({ home, pins, active, onPick }: { home: [number, number]; pins: BlockPin[]; active: string | null; onPick: (id: string) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marks = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    if (!el.current || map.current) return;
    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!;
    const m = new mapboxgl.Map({
      container: el.current,
      style: "mapbox://styles/mapbox/standard",
      config: { basemap: { lightPreset: "night", showPointOfInterestLabels: false, theme: "monochrome" } },
      center: home,
      zoom: 18.6,
      pitch: 62,
      bearing: -29,
      attributionControl: false,
    });
    m.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-right");
    map.current = m;
    m.once("idle", () => m.flyTo({ center: home, zoom: 15.6, pitch: 45, bearing: -10, duration: 3200, essential: true }));
    return () => {
      m.remove();
      map.current = null;
    };
  }, [home]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const list: mapboxgl.Marker[] = [];
    marks.current.clear();
    for (const p of pins) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = p.kind === "home" ? "block-pin block-pin-home" : "block-pin";
      b.setAttribute("aria-label", p.name);
      b.title = p.name;
      b.onclick = () => onPick(p.id);
      marks.current.set(p.id, b);
      list.push(new mapboxgl.Marker({ element: b }).setLngLat([p.lng, p.lat]).addTo(m));
    }
    return () => list.forEach((x) => x.remove());
  }, [pins, onPick]);

  useEffect(() => {
    for (const [id, b] of marks.current) b.setAttribute("data-active", String(id === active));
  }, [active]);

  return <div ref={el} className="size-full" />;
}
