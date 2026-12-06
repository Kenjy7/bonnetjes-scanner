"use client";

import { useEffect, useState } from "react";

export function AiStatus() {
  const [ai, setAi] = useState<boolean | null>(null);
  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((d: { ai: boolean }) => setAi(d.ai))
      .catch(() => setAi(false));
  }, []);
  if (ai === null) return null;
  return (
    <span
      title={
        ai
          ? "Receipts are read by Claude."
          : "No ANTHROPIC_API_KEY set. Sample receipts still work; other files are filled in by hand."
      }
      className={`inline-flex items-center gap-1.5 rounded-full whitespace-nowrap px-2.5 py-1 text-xs font-medium ${
        ai ? "bg-accent-soft text-accent" : "bg-warn-soft text-warn"
      }`}
    >
      <span className={`size-1.5 rounded-full ${ai ? "bg-accent" : "bg-warn"}`} aria-hidden />
      {ai ? "AI on" : "Demo"}<span className="hidden sm:inline">{ai ? "" : " mode"}</span>
    </span>
  );
}
