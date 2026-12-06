"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, CircleAlert, Sparkles, Trash2 } from "lucide-react";
import { deleteReceipt, saveReceipt } from "@/lib/db";
import { CATEGORIES, PAYMENT_METHODS, type Receipt } from "@/lib/receipt";
import { receiptFlags, type Flag } from "@/lib/validation";
import { AmountInput, Field, Select, TextInput } from "./fields";
import { VatEditor } from "./VatEditor";

const UNSURE = 0.8;

export function ReviewForm({ initial, all }: { initial: Receipt; all: Receipt[] }) {
  const router = useRouter();
  const [r, setR] = useState<Receipt>(initial);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const flags = useMemo(() => receiptFlags(r, all), [r, all]);
  const flagFor = (field: Flag["field"]) =>
    flags.find((f) => f.field === field && f.level === "error")?.level ??
    flags.find((f) => f.field === field)?.level;
  const errors = flags.filter((f) => f.level === "error");
  const set = <K extends keyof Receipt>(key: K, value: Receipt[K]) => setR((p) => ({ ...p, [key]: value }));
  const unsure = (n: number) => r.source === "ai" && n < UNSURE;

  async function save(status: Receipt["status"]) {
    setSaving(true);
    await saveReceipt({ ...r, status });
    setSaving(false);
    setSavedAt(Date.now());
    if (status === "approved") {
      const next = all.find((o) => o.id !== r.id && o.status === "needs_review");
      router.push(next ? `/receipts/${next.id}` : "/receipts");
    }
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        void save("approved");
      }}
    >
      {r.source === "ai" && (
        <p className="text-muted flex items-center gap-2 text-xs">
          <Sparkles className="text-accent size-3.5" aria-hidden /> Filled in by AI. Fields marked
          &quot;AI unsure&quot; deserve a second look.
        </p>
      )}
      {r.source === "demo" && (
        <p className="text-muted flex items-center gap-2 text-xs">
          <Sparkles className="text-accent size-3.5" aria-hidden /> Sample receipt: these values are
          bundled with the demo.
        </p>
      )}

      {flags.length > 0 && (
        <ul className="space-y-1.5" aria-label="Checks">
          {flags.map((f, i) => (
            <li
              key={i}
              className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm ${
                f.level === "error" ? "bg-danger-soft text-danger" : "bg-warn-soft text-warn"
              }`}
            >
              {f.level === "error" ? (
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              ) : (
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              )}
              {f.message}
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Merchant" unsure={unsure(r.confidence.merchant)} flagged={flagFor("merchant")}>
          {(id) => (
            <TextInput id={id} value={r.merchant ?? ""} onChange={(e) => set("merchant", e.target.value || null)} />
          )}
        </Field>
        <Field label="Merchant VAT number" flagged={flagFor("merchantVat")}>
          {(id) => (
            <TextInput
              id={id}
              placeholder="BE0123.456.789"
              value={r.merchantVat ?? ""}
              onChange={(e) => set("merchantVat", e.target.value || null)}
            />
          )}
        </Field>
        <Field label="Date" unsure={unsure(r.confidence.date)} flagged={flagFor("date")}>
          {(id) => (
            <TextInput id={id} type="date" value={r.date ?? ""} onChange={(e) => set("date", e.target.value || null)} />
          )}
        </Field>
        <Field label="Total incl. VAT" unsure={unsure(r.confidence.total)} flagged={flagFor("total")}>
          {(id) => <AmountInput id={id} value={r.total} onChange={(n) => set("total", n)} />}
        </Field>
        <Field label="Category">
          {(id) => (
            <Select id={id} value={r.category} onChange={(e) => set("category", e.target.value as Receipt["category"])}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Paid with">
          {(id) => (
            <Select
              id={id}
              value={r.paymentMethod}
              onChange={(e) => set("paymentMethod", e.target.value as Receipt["paymentMethod"])}
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m[0].toUpperCase() + m.slice(1)}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <VatEditor
        lines={r.vatLines}
        total={r.total}
        onChange={(l) => set("vatLines", l)}
        flagged={flagFor("vat") ?? (unsure(r.confidence.vat) ? "warning" : undefined)}
      />

      {r.lineItems.length > 0 && (
        <details className="border-line rounded-xl border px-3 py-2 text-sm">
          <summary className="cursor-pointer text-xs font-medium">
            {r.lineItems.length} line item{r.lineItems.length === 1 ? "" : "s"} read
          </summary>
          <ul className="divide-line mt-2 divide-y">
            {r.lineItems.map((li, i) => (
              <li key={i} className="flex justify-between gap-4 py-1.5">
                <span>
                  {li.quantity && li.quantity > 1 ? `${li.quantity} × ` : ""}
                  {li.description}
                </span>
                <span className="font-mono tabular-nums">{li.total?.toFixed(2).replace(".", ",") ?? "–"}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <Field label="Notes">
        {(id) => (
          <textarea
            id={id}
            rows={2}
            value={r.notes ?? ""}
            onChange={(e) => set("notes", e.target.value || null)}
            className="border-line bg-paper focus:border-accent w-full rounded-lg border px-3 py-2 text-sm outline-none"
          />
        )}
      </Field>

      <div className="border-line flex flex-wrap items-center gap-2 border-t pt-4">
        <button
          type="submit"
          disabled={saving || errors.length > 0}
          title={errors.length ? "Fix the red checks first" : undefined}
          className="bg-accent inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 className="size-4" aria-hidden />
          {r.status === "approved" ? "Save" : "Approve"}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void save(r.status === "approved" ? "approved" : "needs_review")}
          className="border-line hover:bg-paper rounded-lg border px-4 py-2 text-sm font-medium"
        >
          Save draft
        </button>
        {savedAt && <span className="text-muted text-xs">Saved</span>}
        <div className="ml-auto">
          {confirmDelete ? (
            <span className="flex items-center gap-2 text-sm">
              Delete for good?
              <button
                type="button"
                onClick={async () => {
                  await deleteReceipt(r.id);
                  router.push("/receipts");
                }}
                className="bg-danger rounded-md px-3 py-1.5 text-white"
              >
                Delete
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="text-muted">
                Cancel
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="text-muted hover:text-danger inline-flex items-center gap-1 text-sm"
            >
              <Trash2 className="size-4" aria-hidden /> Delete
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
