"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Search } from "lucide-react";
import { Select, TextInput } from "@/components/fields";
import { StatusBadge } from "@/components/ReceiptList";
import { receiptsToCsv } from "@/lib/csv";
import { formatDate, formatMoney, monthKey, monthLabel } from "@/lib/format";
import { CATEGORIES } from "@/lib/receipt";
import { summarize } from "@/lib/stats";
import { useReceipts } from "@/lib/use-receipts";

function download(name: string, content: string, type: string) {
  // BOM so Excel opens accents (é, ë) correctly.
  const url = URL.createObjectURL(new Blob(["﻿", content], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReceiptsPage() {
  const receipts = useReceipts();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [month, setMonth] = useState("all");

  const months = useMemo(
    () => [...new Set((receipts ?? []).map((r) => monthKey(r.date)).filter((m): m is string => !!m))].sort().reverse(),
    [receipts],
  );

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (receipts ?? []).filter(
      (r) =>
        (status === "all" || r.status === status) &&
        (category === "all" || r.category === category) &&
        (month === "all" || monthKey(r.date) === month) &&
        (!needle ||
          [r.merchant, r.fileName, r.notes, r.merchantVat, ...r.lineItems.map((l) => l.description)]
            .filter(Boolean)
            .some((s) => s!.toLowerCase().includes(needle))),
    );
  }, [receipts, q, status, category, month]);

  const sum = summarize(shown);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Receipts</h1>
          <p className="text-muted mt-1 text-sm">
            {shown.length} shown · {formatMoney(sum.total)} total · {formatMoney(sum.vat)} VAT
          </p>
        </div>
        <button
          type="button"
          disabled={shown.length === 0}
          onClick={() =>
            download(
              `receipts-${month === "all" ? "all" : month}.csv`,
              receiptsToCsv(shown),
              "text/csv;charset=utf-8",
            )
          }
          className="bg-accent inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
        >
          <Download className="size-4" aria-hidden /> Export CSV
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          <Search className="text-muted pointer-events-none absolute top-2.5 left-3 size-4" aria-hidden />
          <TextInput
            aria-label="Search receipts"
            placeholder="Search merchant, item, note…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="needs_review">To review</option>
          <option value="approved">Approved</option>
        </Select>
        <Select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <Select aria-label="Filter by month" value={month} onChange={(e) => setMonth(e.target.value)}>
          <option value="all">All months</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {monthLabel(m)}
            </option>
          ))}
        </Select>
      </div>

      {receipts === null ? (
        <div className="bg-card border-line h-64 animate-pulse rounded-xl border" />
      ) : receipts.length === 0 ? (
        <div className="border-line rounded-xl border border-dashed px-4 py-16 text-center">
          <p className="font-medium">No receipts yet</p>
          <Link href="/" className="text-accent mt-1 inline-block text-sm hover:underline">
            Scan your first one →
          </Link>
        </div>
      ) : (
        <div className="border-line bg-card overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="text-muted border-line border-b text-left text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Merchant</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Category</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">VAT</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-line divide-y">
              {shown.map((r) => (
                <tr key={r.id} className="hover:bg-paper">
                  <td className="text-muted px-4 py-3 whitespace-nowrap">{formatDate(r.date)}</td>
                  <td className="px-4 py-3">
                    <Link href={`/receipts/${r.id}`} className="font-medium hover:underline">
                      {r.merchant ?? r.fileName}
                    </Link>
                  </td>
                  <td className="text-muted hidden px-4 py-3 md:table-cell">{r.category}</td>
                  <td className="px-4 py-3">
                    <StatusBadge r={r} all={receipts} />
                  </td>
                  <td className="text-muted px-4 py-3 text-right font-mono tabular-nums">
                    {r.vatLines.length ? formatMoney(r.vatLines.reduce((s, l) => s + l.vat, 0)) : "–"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {formatMoney(r.total, r.currency ?? "EUR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <p className="text-muted px-4 py-8 text-center text-sm">No receipts match.</p>}
        </div>
      )}
    </div>
  );
}
