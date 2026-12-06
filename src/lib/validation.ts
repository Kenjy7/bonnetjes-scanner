import { VAT_RATES, type Extraction, type Receipt } from "./receipt";

export type FlagLevel = "error" | "warning";

export interface Flag {
  field: "merchant" | "merchantVat" | "date" | "total" | "vat" | "duplicate";
  level: FlagLevel;
  message: string;
}

/** Cents-safe rounding for euro amounts. */
export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Belgian enterprise / VAT number check: 10 digits, the last two equal
 * 97 minus (first eight digits mod 97).
 */
export function isValidBelgianVat(input: string): boolean {
  const digits = input.toUpperCase().replace(/^BE/, "").replace(/[^0-9]/g, "");
  const ten = digits.length === 9 ? `0${digits}` : digits;
  if (ten.length !== 10 || !/^[01]/.test(ten)) return false;
  const body = Number(ten.slice(0, 8));
  const check = Number(ten.slice(8));
  return 97 - (body % 97) === check;
}

export function vatTotals(lines: Extraction["vatLines"]): { base: number; vat: number; gross: number } {
  const base = round2(lines.reduce((s, l) => s + l.base, 0));
  const vat = round2(lines.reduce((s, l) => s + l.vat, 0));
  return { base, vat, gross: round2(base + vat) };
}

const TOLERANCE = 0.02;

export function validateExtraction(e: Extraction, today = new Date()): Flag[] {
  const flags: Flag[] = [];

  if (!e.merchant?.trim()) {
    flags.push({ field: "merchant", level: "error", message: "Merchant is missing." });
  }

  if (e.merchantVat && /^BE/i.test(e.merchantVat.trim()) && !isValidBelgianVat(e.merchantVat)) {
    flags.push({
      field: "merchantVat",
      level: "warning",
      message: "This Belgian VAT number fails the checksum. Check for a misread digit.",
    });
  }

  if (!e.date) {
    flags.push({ field: "date", level: "error", message: "Date is missing." });
  } else {
    const d = new Date(`${e.date}T00:00:00`);
    if (Number.isNaN(d.getTime())) {
      flags.push({ field: "date", level: "error", message: "Date is not a valid YYYY-MM-DD date." });
    } else if (d.getTime() > today.getTime() + 86_400_000) {
      flags.push({ field: "date", level: "warning", message: "Date is in the future." });
    } else if (today.getTime() - d.getTime() > 365 * 86_400_000) {
      flags.push({ field: "date", level: "warning", message: "Receipt is older than a year." });
    }
  }

  if (e.total == null) {
    flags.push({ field: "total", level: "error", message: "Total is missing." });
  } else if (e.total <= 0) {
    flags.push({ field: "total", level: "warning", message: "Total is zero or negative (refund?)." });
  }

  for (const line of e.vatLines) {
    if (!(VAT_RATES as readonly number[]).includes(line.rate)) {
      flags.push({
        field: "vat",
        level: "warning",
        message: `${line.rate}% is not a Belgian VAT rate (0, 6, 12 or 21).`,
      });
    } else if (Math.abs(round2((line.base * line.rate) / 100) - line.vat) > TOLERANCE) {
      flags.push({
        field: "vat",
        level: "warning",
        message: `VAT at ${line.rate}% does not match its base amount.`,
      });
    }
  }

  if (e.total != null && e.vatLines.length > 0) {
    const { gross } = vatTotals(e.vatLines);
    if (Math.abs(gross - e.total) > TOLERANCE) {
      flags.push({
        field: "vat",
        level: "error",
        message: `VAT lines add up to €${gross.toFixed(2)}, but the total is €${e.total.toFixed(2)}.`,
      });
    }
  }

  return flags;
}

/** Same file twice, or same merchant + date + total. */
export function findDuplicate(r: Receipt, all: Receipt[]): Receipt | undefined {
  return all.find(
    (o) =>
      o.id !== r.id &&
      (o.fileHash === r.fileHash ||
        (!!r.merchant &&
          o.merchant?.toLowerCase() === r.merchant.toLowerCase() &&
          o.date === r.date &&
          o.total === r.total)),
  );
}

export function receiptFlags(r: Receipt, all: Receipt[]): Flag[] {
  const flags = validateExtraction(r);
  const dup = findDuplicate(r, all);
  if (dup) {
    flags.push({
      field: "duplicate",
      level: "warning",
      message: `Looks like a duplicate of "${dup.merchant ?? dup.fileName}".`,
    });
  }
  return flags;
}
