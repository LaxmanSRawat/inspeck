"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { ScoredListing } from "@/lib/report";

const pinColor = (s: number | null) => (s == null ? "var(--brand-paper-2)" : s >= 75 ? "var(--brand-mint)" : s >= 55 ? "var(--brand-amber)" : "var(--brand-red)");
const short = (p: number | null) => (p == null ? "–" : p >= 10000 ? `$${Math.round(p / 1000)}k` : `$${(p / 1000).toFixed(1)}k`);

export function AreaMap({
  center,
  listings,
  active,
  onHover,
  onPick,
}: {
  center: [number, number];
  listings: ScoredListing[];
  active: string | null;
  onHover: (url: string | null) => void;
  onPick: (url: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const pins = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    if (!el.current || map.current) return;
    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!;
    const m = new mapboxgl.Map({
      container: el.current,
      style: "mapbox://styles/mapbox/standard",
      config: { basemap: { lightPreset: "night", showPointOfInterestLabels: false, showTransitLabels: true, theme: "monochrome" } },
      center,
      zoom: 14.6,
      pitch: 45,
      bearing: -29, // Manhattan grid
      attributionControl: false,
    });
    m.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-right");
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
  }, [center]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const markers: mapboxgl.Marker[] = [];
    pins.current.clear();
    for (const l of listings) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "area-pin";
      b.style.setProperty("--pin", pinColor(l.score));
      b.textContent = short(l.price);
      b.setAttribute("aria-label", `${l.name}, ${l.price ? "$" + l.price.toLocaleString() : "price unknown"}`);
      b.onmouseenter = () => onHover(l.url);
      b.onmouseleave = () => onHover(null);
      b.onclick = () => onPick(l.url);
      pins.current.set(l.url, b);
      markers.push(new mapboxgl.Marker({ element: b }).setLngLat([l.lng, l.lat]).addTo(m));
    }
    return () => markers.forEach((mk) => mk.remove());
  }, [listings, onHover, onPick]);

  useEffect(() => {
    for (const [url, b] of pins.current) b.setAttribute("data-active", String(url === active));
  }, [active]);

  return <div ref={el} className="size-full" />;
}
