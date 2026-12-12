"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1800);
      }}
      className="rounded-full border border-input px-5 py-2.5 text-sm hover:border-foreground"
    >
      {done ? "Copied" : "Copy all questions"}
    </button>
  );
}
