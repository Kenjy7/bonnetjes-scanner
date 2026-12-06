"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { formatDate, formatMoney } from "@/lib/format";
import type { Receipt } from "@/lib/receipt";
import { receiptFlags } from "@/lib/validation";

export function StatusBadge({ r, all }: { r: Receipt; all: Receipt[] }) {
  if (r.status === "approved") {
    return (
      <span className="bg-accent-soft text-accent inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium">
        <CheckCircle2 className="size-3" aria-hidden /> Approved
      </span>
    );
  }
  const issues = receiptFlags(r, all).length;
  return issues > 0 ? (
    <span className="bg-warn-soft text-warn inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium">
      <AlertTriangle className="size-3" aria-hidden /> {issues} to check
    </span>
  ) : (
    <span className="bg-paper text-muted border-line inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium">
      <Clock className="size-3" aria-hidden /> To review
    </span>
  );
}

export function ReceiptList({ receipts, all }: { receipts: Receipt[]; all: Receipt[] }) {
  return (
    <ul className="border-line bg-card divide-line divide-y overflow-hidden rounded-xl border">
      {receipts.map((r) => (
        <li key={r.id}>
          <Link
            href={`/receipts/${r.id}`}
            className="hover:bg-paper flex items-center gap-4 px-4 py-3 transition-colors"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{r.merchant ?? r.fileName}</div>
              <div className="text-muted text-xs">
                {formatDate(r.date)} · {r.category}
              </div>
            </div>
            <StatusBadge r={r} all={all} />
            <div className="w-24 text-right font-mono text-sm tabular-nums">
              {formatMoney(r.total, r.currency ?? "EUR")}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
