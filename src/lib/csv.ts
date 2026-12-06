import type { Receipt } from "./receipt";
import { vatTotals } from "./validation";

function cell(v: string | number | null | undefined): string {
  if (v == null) return "";
  const s = typeof v === "number" ? v.toFixed(2) : v;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Semicolon-separated, the default for Excel with Belgian regional settings.
 * One row per receipt, with VAT split out per rate.
 */
export function receiptsToCsv(receipts: Receipt[]): string {
  const header = [
    "date",
    "merchant",
    "merchant_vat",
    "category",
    "payment_method",
    "currency",
    "total",
    "net",
    "vat_total",
    "vat_6",
    "vat_12",
    "vat_21",
    "status",
    "file",
  ];
  const rows = receipts.map((r) => {
    const t = vatTotals(r.vatLines);
    const byRate = (rate: number) =>
      r.vatLines.filter((l) => l.rate === rate).reduce((s, l) => s + l.vat, 0);
    return [
      r.date,
      r.merchant,
      r.merchantVat,
      r.category,
      r.paymentMethod,
      r.currency,
      r.total,
      r.vatLines.length ? t.base : null,
      r.vatLines.length ? t.vat : null,
      byRate(6) || null,
      byRate(12) || null,
      byRate(21) || null,
      r.status,
      r.fileName,
    ]
      .map(cell)
      .join(";");
  });
  return [header.join(";"), ...rows].join("\r\n");
}
