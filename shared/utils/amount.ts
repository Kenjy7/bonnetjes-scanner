import type { VatLine } from "./receipt";
import { round2 } from "./validation";

/** Parses "12,50", "12.50" and "1.234,50" (Belgian thousands) as numbers. */
export function parseAmount(raw: string): number | null {
  const s = raw.trim().replace(/\s|€/g, "");
  if (!s) return null;
  const normalized =
    s.includes(",") && s.includes(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(",", ".");
  const n = Number(normalized);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

/** "12,50" for an input field; empty for no value. */
export function showAmount(n: number | null): string {
  return n == null ? "" : n.toFixed(2).replace(".", ",");
}

/** Split a gross amount (incl. VAT) into base and VAT for one rate. */
export function splitGross(gross: number, rate: number): VatLine {
  const base = round2(gross / (1 + rate / 100));
  return { rate, base, vat: round2(gross - base) };
}
