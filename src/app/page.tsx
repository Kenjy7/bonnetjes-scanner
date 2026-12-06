"use client";

import Link from "next/link";
import { ReceiptList } from "@/components/ReceiptList";
import { StatCard } from "@/components/StatCard";
import { UploadZone } from "@/components/UploadZone";
import { formatMoney, monthLabel } from "@/lib/format";
import { inMonth, summarize } from "@/lib/stats";
import { useCurrentMonth } from "@/lib/use-month";
import { useReceipts } from "@/lib/use-receipts";

export default function ScanPage() {
  const receipts = useReceipts();
  const month = useCurrentMonth();
  const thisMonth = summarize(month ? inMonth(receipts ?? [], month) : []);
  const toReview = (receipts ?? []).filter((r) => r.status === "needs_review");

  return (
    <div className="space-y-10">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Scan a receipt</h1>
        <p className="text-muted max-w-2xl">
          Upload a photo or PDF. The AI fills in the fields, you check them, and everything is ready to
          export for your accountant.
        </p>
      </section>

      <UploadZone />

      <section className="grid gap-3 sm:grid-cols-3">
        <StatCard label={month ? `Spent in ${monthLabel(month)}` : "Spent this month"} value={formatMoney(thisMonth.total)} />
        <StatCard label="VAT paid this month" value={formatMoney(thisMonth.vat)} />
        <StatCard
          label="Waiting for review"
          value={String(toReview.length)}
          tone={toReview.length > 0 ? "warn" : "default"}
        />
      </section>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">To review</h2>
          <Link href="/receipts" className="text-accent text-sm hover:underline">
            All receipts →
          </Link>
        </div>
        {receipts === null ? (
          <div className="bg-card border-line h-24 animate-pulse rounded-xl border" />
        ) : toReview.length === 0 ? (
          <p className="text-muted border-line rounded-xl border border-dashed px-4 py-6 text-center text-sm">
            Nothing to review. New scans show up here first.
          </p>
        ) : (
          <ReceiptList receipts={toReview.slice(0, 6)} all={receipts} />
        )}
      </section>
    </div>
  );
}
