"use client";

import { useId, useState } from "react";

const inputClass =
  "border-line bg-paper w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-accent";

export function Field({
  label,
  unsure,
  flagged,
  children,
}: {
  label: string;
  unsure?: boolean;
  flagged?: "error" | "warning";
  children: (id: string) => React.ReactNode;
}) {
  const id = useId();
  const ring =
    flagged === "error"
      ? "ring-2 ring-danger/40 rounded-lg"
      : flagged === "warning" || unsure
        ? "ring-2 ring-warn/40 rounded-lg"
        : "";
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="flex items-center gap-2 text-xs font-medium">
        {label}
        {unsure && !flagged && (
          <span className="bg-warn-soft text-warn rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase">
            AI unsure
          </span>
        )}
      </label>
      <div className={ring}>{children(id)}</div>
    </div>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

/** Parses "12,50", "12.50" and "1.234,50" (Belgian thousands) as numbers. */
export function parseAmount(raw: string): number | null {
  const s = raw.trim().replace(/\s|€/g, "");
  if (!s) return null;
  const normalized =
    s.includes(",") && s.includes(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(",", ".");
  const n = Number(normalized);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

/** Text input for euro amounts that accepts a comma and keeps the user's typing. */
export function AmountInput({
  value,
  onChange,
  ...rest
}: {
  value: number | null;
  onChange: (n: number | null) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const show = (n: number | null) => (n == null ? "" : n.toFixed(2).replace(".", ","));
  const [text, setText] = useState(show(value));
  const [prev, setPrev] = useState(value);
  // Sync when the value changes from outside (e.g. auto-split), not while typing.
  if (value !== prev) {
    setPrev(value);
    if (parseAmount(text) !== value) setText(show(value));
  }
  return (
    <TextInput
      {...rest}
      inputMode="decimal"
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(parseAmount(e.target.value));
      }}
      className="text-right font-mono tabular-nums"
    />
  );
}
