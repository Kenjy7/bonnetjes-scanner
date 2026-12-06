import { describe, expect, it } from "vitest";
import { parseAmount } from "@/components/fields";
import { receiptsToCsv } from "../csv";
import { emptyExtraction, type Receipt } from "../receipt";
import { byCategory, byMonth, summarize, vatByRate } from "../stats";
import { splitGross } from "@/components/VatEditor";

function r(over: Partial<Receipt>): Receipt {
  return {
    ...emptyExtraction(), id: crypto.randomUUID(), status: "approved", fileName: "f.png", fileType: "image/png",
    fileHash: crypto.randomUUID(), source: "ai", createdAt: 1, updatedAt: 1, ...over,
  };
}

const list = [
  r({ merchant: 'Café "De Hoek"; Gent', date: "2026-12-04", total: 57.5, category: "Meals & drinks",
      vatLines: [{ rate: 12, base: 38.84, vat: 4.66 }, { rate: 21, base: 11.57, vat: 2.43 }] }),
  r({ merchant: "Bakkerij", date: "2026-11-28", total: 12.8, category: "Groceries", vatLines: [{ rate: 6, base: 12.08, vat: 0.72 }] }),
  r({ merchant: "London cab", date: "2026-12-01", total: 30, currency: "GBP", category: "Fuel & transport" }),
];

describe("receiptsToCsv", () => {
  it("writes a semicolon CSV with VAT split per rate and quotes awkward text", () => {
    const [header, first] = receiptsToCsv(list).split("\r\n");
    expect(header.split(";")).toContain("vat_21");
    expect(first).toContain('"Café ""De Hoek""; Gent"');
    expect(first).toContain(";57.50;50.41;7.09;;4.66;2.43;");
  });
});

describe("stats", () => {
  it("sums only euro receipts", () => {
    expect(summarize(list)).toEqual({ total: 70.3, vat: 7.81, count: 3 });
  });
  it("groups by category and month", () => {
    expect(byCategory(list)[0]).toEqual({ category: "Meals & drinks", total: 57.5, count: 1 });
    const months = byMonth(list, 2, new Date("2026-12-15"));
    expect(months).toEqual([{ key: "2026-11", total: 12.8 }, { key: "2026-12", total: 57.5 }]);
  });
  it("totals VAT per rate", () => {
    expect(vatByRate(list).map((v) => v.rate)).toEqual([6, 12, 21]);
  });
});

describe("amount helpers", () => {
  it("parses Belgian and English notation", () => {
    expect(parseAmount("12,50")).toBe(12.5);
    expect(parseAmount("1.234,56")).toBe(1234.56);
    expect(parseAmount("€ 7.99")).toBe(7.99);
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("")).toBeNull();
  });
  it("splits a gross amount into base and VAT", () => {
    expect(splitGross(12.1, 21)).toEqual({ rate: 21, base: 10, vat: 2.1 });
    expect(splitGross(10.6, 6)).toEqual({ rate: 6, base: 10, vat: 0.6 });
  });
});
