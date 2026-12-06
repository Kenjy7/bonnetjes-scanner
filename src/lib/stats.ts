import { monthKey } from "./format";
import type { Category, Receipt } from "./receipt";
import { round2, vatTotals } from "./validation";

/** Only EUR amounts are summed; other currencies are listed but not converted. */
function eur(rs: Receipt[]): Receipt[] {
  return rs.filter((r) => (r.currency ?? "EUR") === "EUR" && r.total != null);
}

export function summarize(rs: Receipt[]): { total: number; vat: number; count: number } {
  const list = eur(rs);
  return {
    total: round2(list.reduce((s, r) => s + (r.total ?? 0), 0)),
    vat: round2(list.reduce((s, r) => s + vatTotals(r.vatLines).vat, 0)),
    count: rs.length,
  };
}

export function inMonth(rs: Receipt[], key: string): Receipt[] {
  return rs.filter((r) => monthKey(r.date) === key);
}

export function byCategory(rs: Receipt[]): { category: Category; total: number; count: number }[] {
  const map = new Map<Category, { total: number; count: number }>();
  for (const r of eur(rs)) {
    const cur = map.get(r.category) ?? { total: 0, count: 0 };
    map.set(r.category, { total: round2(cur.total + (r.total ?? 0)), count: cur.count + 1 });
  }
  return [...map.entries()]
    .map(([category, v]) => ({ category, ...v }))
    .sort((a, b) => b.total - a.total);
}

export function byMonth(rs: Receipt[], months: number, now = new Date()): { key: string; total: number }[] {
  const out: { key: string; total: number }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    out.push({ key, total: summarize(inMonth(rs, key)).total });
  }
  return out;
}

export function vatByRate(rs: Receipt[]): { rate: number; base: number; vat: number }[] {
  const map = new Map<number, { base: number; vat: number }>();
  for (const r of eur(rs)) {
    for (const l of r.vatLines) {
      const cur = map.get(l.rate) ?? { base: 0, vat: 0 };
      map.set(l.rate, { base: round2(cur.base + l.base), vat: round2(cur.vat + l.vat) });
    }
  }
  return [...map.entries()].map(([rate, v]) => ({ rate, ...v })).sort((a, b) => a.rate - b.rate);
}

export function currentMonthKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}
