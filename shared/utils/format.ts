const money = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" });

export function formatMoney(n: number | null | undefined, currency = "EUR"): string {
  if (n == null) return "–";
  if (currency !== "EUR") {
    return new Intl.NumberFormat("nl-BE", { style: "currency", currency }).format(n);
  }
  return money.format(n);
}

export function formatDate(iso: string | null): string {
  if (!iso) return "–";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** "2026-12" for grouping. */
export function monthKey(iso: string | null): string | null {
  return iso && /^\d{4}-\d{2}/.test(iso) ? iso.slice(0, 7) : null;
}

export function monthLabel(key: string): string {
  const d = new Date(`${key}-01T00:00:00`);
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}
