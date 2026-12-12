"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type Place = { name: string; full: string; lng: number; lat: number };

/** "Moving from": a real place, picked from Mapbox geocoding suggestions. */
export function LocationInput({ value, onChange }: { value: Place | null; onChange: (p: Place | null) => void }) {
  const [q, setQ] = useState(value?.full ?? "");
  const [items, setItems] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (q.trim().length < 2 || q === value?.full) return;
    timer.current = setTimeout(async () => {
      const u = `https://api.mapbox.com/search/geocode/v6/forward?${new URLSearchParams({
        q,
        autocomplete: "true",
        limit: "5",
        types: "place,locality,neighborhood,address,postcode",
        access_token: process.env.NEXT_PUBLIC_MAPBOX_TOKEN!,
      })}`;
      try {
        const j = await (await fetch(u)).json();
        setItems(
          (j.features ?? []).map((f: { properties: { name: string; full_address?: string; place_formatted?: string }; geometry: { coordinates: [number, number] } }) => ({
            name: f.properties.name,
            full: f.properties.full_address ?? [f.properties.name, f.properties.place_formatted].filter(Boolean).join(", "),
            lng: f.geometry.coordinates[0],
            lat: f.geometry.coordinates[1],
          })),
        );
        setOpen(true);
        setActive(0);
      } catch {
        setItems([]);
      }
    }, 250);
  }, [q, value?.full]);

  const pick = (p: Place) => {
    onChange(p);
    setQ(p.full);
    setOpen(false);
  };

  return (
    <div className="relative">
      <input
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-controls="from-list"
        placeholder="Start typing a city or address"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          if (value) onChange(null);
        }}
        onFocus={() => items.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (!open || !items.length) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(items.length - 1, a + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(0, a - 1));
          } else if (e.key === "Enter") {
            e.preventDefault();
            pick(items[active]);
          }
        }}
        className={cn("w-full truncate rounded-2xl border bg-background py-3 pr-20 pl-4 text-base outline-none focus:border-mint", value ? "border-mint" : "border-input")}
      />
      {value && <span className="absolute top-1/2 right-4 -translate-y-1/2 text-xs text-mint">✓ found</span>}
      {open && items.length > 0 && (
        <ul id="from-list" role="listbox" className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-line bg-popover shadow-xl">
          {items.map((p, i) => (
            <li
              key={`${p.full}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(p);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn("cursor-pointer px-4 py-2.5 text-sm", i === active && "bg-card")}
            >
              <span className="font-semibold">{p.name}</span>
              <span className="block text-xs text-muted-foreground">{p.full}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Straight-line miles between two points. */
export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 3958.8, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
