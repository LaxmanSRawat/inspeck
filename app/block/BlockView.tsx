"use client";

import { useCallback, useState } from "react";
import { BlockMap, type BlockPin } from "@/components/BlockMap";
import { Quests } from "@/components/Quests";
import type { DiningSpot } from "@/lib/bilt/member";
import { cn } from "@/lib/utils";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Bilt } from "@/components/brand/BiltLogo";

/** Google Maps search for the spot: name + street finds the place card; coordinates are the fallback. */
function mapsUrl(s: { name: string; street: string; lat: number; lng: number }) {
  const q = s.street ? `${s.name}, ${s.street}, New York, NY` : `${s.lat},${s.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function BlockView({ home, homeLabel, spots }: { home: [number, number]; homeLabel: string; spots: (DiningSpot & { lng: number; lat: number })[] }) {
  const [active, setActive] = useState<string | null>(null);
  const pins: BlockPin[] = [{ id: "home", name: homeLabel, lng: home[0], lat: home[1], kind: "home" }, ...spots.map((s) => ({ id: s.id, name: s.name, lng: s.lng, lat: s.lat, kind: "dining" as const }))];
  const onPick = useCallback((id: string) => {
    setActive(id);
    document.getElementById(`spot-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, []);
  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_420px]">
      <div className="relative min-h-[460px] overflow-hidden rounded-3xl border border-line">
        <div className="absolute inset-0">
          <BlockMap home={home} pins={pins} active={active} onPick={onPick} />
        </div>
      </div>
      <aside className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-1">
        <Quests />
        <h2 className="pt-2 text-[13px] tracking-wide text-muted-foreground uppercase"><Bilt /> Dining near you</h2>
        {spots.length === 0 && <p className="text-sm text-muted-foreground">Sign in with <Bilt /> to see <Bilt /> Dining spots on your block.</p>}
        {spots.map((s) => (
          <div
            key={s.id}
            id={`spot-${s.id}`}
            onMouseEnter={() => setActive(s.id)}
            className={cn("flex flex-col rounded-2xl border transition-colors", active === s.id ? "border-violet bg-card" : "border-line hover:border-input")}
          >
            <button type="button" onClick={() => setActive(s.id)} className="flex flex-col gap-1 px-4 pt-4 pb-2 text-left">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{s.name}</span>
                {s.miles != null && <span className="shrink-0 text-xs text-muted-foreground">{s.miles} mi</span>}
              </span>
              <span className="text-xs text-muted-foreground">
                {s.street}
                {s.neighborhood ? ` · ${s.neighborhood}` : ""}
              </span>
              <span className="line-clamp-2 text-sm text-foreground/80">{s.description}</span>
            </button>
            <a
              href={mapsUrl(s)}
              target="_blank"
              rel="noopener noreferrer"
              className="mx-4 mb-3 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-mint underline-offset-4 hover:underline"
            >
              <MapPin className="size-3.5" aria-hidden />
              Open in Google Maps
              <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
          </div>
        ))}
      </aside>
    </div>
  );
}
