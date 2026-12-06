"use client";

import { useMemo, useState } from "react";
import { Select } from "@/components/fields";
import { StatCard } from "@/components/StatCard";
import { clearAll } from "@/lib/db";
import { formatMoney, monthKey, monthLabel } from "@/lib/format";
import { byCategory, byMonth, inMonth, summarize, vatByRate } from "@/lib/stats";
import { useCurrentMonth } from "@/lib/use-month";
import { useReceipts } from "@/lib/use-receipts";

export default function OverviewPage() {
  const receipts = useReceipts();
  const [scope, setScope] = useState("approved");
  const today = useCurrentMonth();
  const [picked, setPicked] = useState<string | null>(null);
  const month = picked ?? today ?? "";
  const [confirmClear, setConfirmClear] = useState(false);

  const pool = useMemo(
    () => (receipts ?? []).filter((r) => scope === "all" || r.status === "approved"),
    [receipts, scope],
  );
  const months = useMemo(() => {
    const set = new Set(pool.map((r) => monthKey(r.date)).filter((m): m is string => !!m));
    if (today) set.add(today);
    return [...set].sort().reverse();
  }, [pool, today]);

  const monthReceipts = inMonth(pool, month);
  const sum = summarize(monthReceipts);
  const trend = today ? byMonth(pool, 6, new Date(`${today}-15T12:00:00`)) : [];
  const maxTrend = Math.max(1, ...trend.map((t) => t.total));
  const cats = byCategory(monthReceipts);
  const maxCat = Math.max(1, ...cats.map((c) => c.total));
  const vat = vatByRate(monthReceipts);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Overview</h1>
          <p className="text-muted mt-1 text-sm">Spending per month and category, and the VAT you can reclaim.</p>
        </div>
        <div className="flex gap-2">
          <Select aria-label="Which receipts" value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="approved">Approved only</option>
            <option value="all">Include to review</option>
          </Select>
          <Select aria-label="Month" value={month} onChange={(e) => setPicked(e.target.value)}>
            {months.map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total spent" value={formatMoney(sum.total)} hint={`${sum.count} receipts`} />
        <StatCard
          label="Excl. VAT"
          value={formatMoney(sum.total - sum.vat)}
          hint="What it cost the business"
        />
        <StatCard label="VAT paid" value={formatMoney(sum.vat)} hint="Possibly reclaimable" />
      </section>

      <section className="border-line bg-card rounded-xl border p-5">
        <h2 className="mb-4 text-sm font-semibold">Last 6 months</h2>
        <div className="flex h-44 items-end gap-3" role="img" aria-label="Bar chart of spending per month">
          {trend.map((t) => (
            <div key={t.key} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-muted font-mono text-[11px] tabular-nums">
                {t.total ? formatMoney(t.total) : ""}
              </span>
              <div
                className={`w-full max-w-14 rounded-t-md ${t.key === month ? "bg-accent" : "bg-accent/30"}`}
                style={{ height: `${Math.max(2, (t.total / maxTrend) * 120)}px` }}
              />
              <span className="text-muted text-xs">{monthLabel(t.key).split(" ")[0].slice(0, 3)}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="border-line bg-card rounded-xl border p-5">
          <h2 className="mb-4 text-sm font-semibold">By category</h2>
          {cats.length === 0 ? (
            <p className="text-muted text-sm">No receipts in {monthLabel(month)}.</p>
          ) : (
            <ul className="space-y-3">
              {cats.map((c) => (
                <li key={c.category} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>
                      {c.category} <span className="text-muted">· {c.count}</span>
                    </span>
                    <span className="font-mono tabular-nums">{formatMoney(c.total)}</span>
                  </div>
                  <div className="bg-paper h-2 overflow-hidden rounded-full">
                    <div className="bg-accent h-full rounded-full" style={{ width: `${(c.total / maxCat) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border-line bg-card rounded-xl border p-5">
          <h2 className="mb-4 text-sm font-semibold">VAT per rate</h2>
          {vat.length === 0 ? (
            <p className="text-muted text-sm">No VAT lines in {monthLabel(month)}.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-muted text-left text-xs uppercase">
                <tr>
                  <th className="pb-2 font-medium">Rate</th>
                  <th className="pb-2 text-right font-medium">Excl. VAT</th>
                  <th className="pb-2 text-right font-medium">VAT</th>
                </tr>
              </thead>
              <tbody className="divide-line divide-y font-mono tabular-nums">
                {vat.map((v) => (
                  <tr key={v.rate}>
                    <td className="py-2 font-sans">{v.rate}%</td>
                    <td className="py-2 text-right">{formatMoney(v.base)}</td>
                    <td className="py-2 text-right">{formatMoney(v.vat)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="text-muted mt-4 text-xs">
            Whether VAT is deductible depends on your situation (e.g. restaurant costs are not). Check with
            your accountant.
          </p>
        </section>
      </div>

      <section className="border-line rounded-xl border border-dashed p-5 text-sm">
        <h2 className="font-semibold">Your data</h2>
        <p className="text-muted mt-1">
          Receipts and photos are stored only in this browser (IndexedDB). Nothing is saved on a server; a
          scan is sent to the AI once to read it.
        </p>
        <div className="mt-3">
          {confirmClear ? (
            <span className="flex items-center gap-2">
              Delete all {receipts?.length ?? 0} receipts and photos?
              <button
                type="button"
                onClick={async () => {
                  await clearAll();
                  setConfirmClear(false);
                }}
                className="bg-danger rounded-md px-3 py-1.5 text-white"
              >
                Delete everything
              </button>
              <button type="button" onClick={() => setConfirmClear(false)} className="text-muted">
                Cancel
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={!receipts?.length}
              className="text-danger hover:underline disabled:opacity-40"
            >
              Delete all data
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
