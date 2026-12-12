"use client";

import Image from "next/image";
import { ScoreBadge } from "@/components/ScoreBadge";
import type { ScoredListing } from "@/lib/report";
import { ordinal } from "@/lib/verdict";
import { SourceTags } from "./SourceTags";

export function PinCard({ l, onOpen, onClose }: { l: ScoredListing; onOpen: (e: React.MouseEvent) => void; onClose: () => void }) {
  return (
    <div className="rise absolute bottom-6 left-1/2 z-30 flex w-[380px] max-w-[calc(100%-2rem)] -translate-x-1/2 gap-3 rounded-3xl border border-line bg-background/95 p-3 shadow-2xl backdrop-blur">
      <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-card">
        {l.images[0] && <Image src={l.images[0]} alt="" fill sizes="96px" className="object-cover" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <span className="truncate font-semibold">{l.name}</span>
          <button type="button" onClick={onClose} aria-label="Close" className="-mt-1 text-lg leading-none text-muted-foreground hover:text-foreground">
            ×
          </button>
        </div>
        <span className="text-sm text-muted-foreground">
          {l.price ? `${l.kind === "building" ? "from " : ""}$${l.price.toLocaleString()}/mo` : "Price on request"}
          {l.beds != null ? ` · ${l.beds === 0 ? "Studio" : `${l.beds}BR`}` : ""}
          {l.floor ? ` · ${ordinal(l.floor)} floor` : ""}
        </span>
        <div className="flex items-center gap-2">
          <ScoreBadge score={l.score} />
          <SourceTags sources={l.sources} kind={l.kind} />
        </div>
        <button type="button" onClick={onOpen} className="mt-1 w-fit rounded-full bg-mint px-4 py-1.5 text-sm font-semibold text-background hover:brightness-110">
          View report
        </button>
      </div>
    </div>
  );
}
