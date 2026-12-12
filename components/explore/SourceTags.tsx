import type { Source } from "@/lib/streeteasy";

export function SourceTags({ sources, kind }: { sources?: Source[]; kind?: "unit" | "building" }) {
  return (
    <span className="flex flex-wrap gap-1">
      {(sources ?? [{ name: "StreetEasy", url: "" }]).map((s) => (
        <a
          key={s.name}
          href={s.url || undefined}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="rounded-full border border-line px-2 py-0.5 text-[11px] text-muted-foreground hover:text-foreground"
        >
          {s.name}
        </a>
      ))}
      {kind === "building" && <span className="rounded-full border border-amber/60 px-2 py-0.5 text-[11px] text-amber">Building</span>}
    </span>
  );
}
