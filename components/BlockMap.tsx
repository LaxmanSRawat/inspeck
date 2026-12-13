"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { createRoot, type Root } from "react-dom/client";
import { basemap } from "@/lib/theme";
import { Coin3D } from "@/components/brand/Coin3D";

/** Home: an engraved map pin with a little house, bobbing over the building. */
function HomePin() {
  return (
    <span aria-hidden className="home-pin">
      <svg viewBox="0 0 40 52" className="size-full">
        <path d="M20 50 C20 50 4 31 4 19 A16 16 0 0 1 36 19 C36 31 20 50 20 50 Z" className="home-pin-body" />
        <path d="M12.5 21.5 L20 14.5 L27.5 21.5 M14.5 19.8 V27.5 H25.5 V19.8 M18 27.5 V22.8 H22 V27.5" fill="none" className="home-pin-glyph" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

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
      config: basemap(),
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
    const roots: Root[] = [];
    marks.current.clear();
    pins.forEach((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = p.kind === "home" ? "block-pin block-pin-home" : "block-pin";
      // Stagger the turning so the coins don't spin in lockstep.
      b.style.setProperty("--spin-delay", `${-(i * 0.83) % 6}s`);
      const r = createRoot(b);
      r.render(p.kind === "home" ? <HomePin /> : <Coin3D glyph="dining" size={30} />);
      roots.push(r);
      b.setAttribute("aria-label", p.name);
      b.title = p.name;
      b.onclick = () => onPick(p.id);
      marks.current.set(p.id, b);
      list.push(new mapboxgl.Marker({ element: b, anchor: p.kind === "home" ? "bottom" : "center" }).setLngLat([p.lng, p.lat]).addTo(m));
    });
    return () => {
      list.forEach((x) => x.remove());
      // Unmount after the current render pass finishes.
      queueMicrotask(() => roots.forEach((r) => r.unmount()));
    };
  }, [pins, onPick]);

  useEffect(() => {
    for (const [id, b] of marks.current) b.setAttribute("data-active", String(id === active));
  }, [active]);

  return <div ref={el} className="size-full" />;
}
