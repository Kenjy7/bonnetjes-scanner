"use client";

import { Plus, Trash2, Wand2 } from "lucide-react";
import { formatMoney } from "@/lib/format";
import { VAT_RATES, type VatLine } from "@/lib/receipt";
import { round2, vatTotals } from "@/lib/validation";
import { AmountInput, Select } from "./fields";

/** Split a gross amount (incl. VAT) into base and VAT for one rate. */
export function splitGross(gross: number, rate: number): VatLine {
  const base = round2(gross / (1 + rate / 100));
  return { rate, base, vat: round2(gross - base) };
}

export function VatEditor({
  lines,
  total,
  onChange,
  flagged,
}: {
  lines: VatLine[];
  total: number | null;
  onChange: (lines: VatLine[]) => void;
  flagged?: "error" | "warning";
}) {
  const t = vatTotals(lines);
  const update = (i: number, patch: Partial<VatLine>) =>
    onChange(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <fieldset
      className={`border-line space-y-2 rounded-xl border p-3 ${
        flagged === "error" ? "ring-danger/40 ring-2" : flagged ? "ring-warn/40 ring-2" : ""
      }`}
    >
      <legend className="px-1 text-xs font-medium">VAT per rate</legend>
      {lines.length > 0 && (
        <div className="text-muted grid grid-cols-[5.5rem_1fr_1fr_2rem] gap-2 px-0.5 text-[11px] font-medium uppercase">
          <span>Rate</span>
          <span className="text-right">Excl. VAT</span>
          <span className="text-right">VAT</span>
          <span />
        </div>
      )}
      {lines.map((l, i) => (
        <div key={i} className="grid grid-cols-[5.5rem_1fr_1fr_2rem] items-center gap-2">
          <Select
            aria-label={`Rate of VAT line ${i + 1}`}
            value={l.rate}
            onChange={(e) => update(i, { rate: Number(e.target.value) })}
          >
            {[...new Set([...VAT_RATES, l.rate])].map((r) => (
              <option key={r} value={r}>
                {r}%
              </option>
            ))}
          </Select>
          <AmountInput
            aria-label={`Base of VAT line ${i + 1}`}
            value={l.base}
            onChange={(n) => update(i, { base: n ?? 0 })}
          />
          <AmountInput
            aria-label={`VAT of VAT line ${i + 1}`}
            value={l.vat}
            onChange={(n) => update(i, { vat: n ?? 0 })}
          />
          <button
            type="button"
            onClick={() => onChange(lines.filter((_, j) => j !== i))}
            className="text-muted hover:text-danger flex justify-center"
            aria-label={`Remove VAT line ${i + 1}`}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => onChange([...lines, { rate: 21, base: 0, vat: 0 }])}
          className="text-accent inline-flex items-center gap-1 text-xs font-medium hover:underline"
        >
          <Plus className="size-3.5" aria-hidden /> Add rate
        </button>
        {total != null && total > 0 && (
          <button
            type="button"
            onClick={() => onChange([splitGross(total, lines[0]?.rate ?? 21)])}
            className="text-muted hover:text-ink inline-flex items-center gap-1 text-xs"
            title="Replace the lines with one line that splits the total at the first rate"
          >
            <Wand2 className="size-3.5" aria-hidden /> Split total at {lines[0]?.rate ?? 21}%
          </button>
        )}
        {lines.length > 0 && (
          <span className="text-muted ml-auto font-mono text-xs tabular-nums">
            {formatMoney(t.base)} + {formatMoney(t.vat)} = {formatMoney(t.gross)}
          </span>
        )}
      </div>
    </fieldset>
  );
}
