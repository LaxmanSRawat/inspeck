"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Search-bar field: small label over a themed dropdown (replaces the native select). */
export function FieldSelect<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex min-w-0 flex-col md:min-w-32">
      <span className="text-[11px] text-muted-foreground">{label}</span>
      <Select items={options} value={value} onValueChange={(v) => v != null && onChange(v as T)}>
        <SelectTrigger
          aria-label={label}
          className="h-auto w-full min-w-0 border-0 bg-transparent p-0 text-[15px] [&_span]:truncate shadow-none hover:bg-transparent focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="start" sideOffset={10} className="min-w-44 rounded-2xl border border-line bg-popover p-1">
          {options.map((o) => (
            <SelectItem key={String(o.value)} value={o.value} className="rounded-xl px-3 py-2 text-sm">
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
