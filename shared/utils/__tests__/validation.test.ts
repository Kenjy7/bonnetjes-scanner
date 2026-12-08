import { describe, expect, it } from "vitest";
import { emptyExtraction, type Extraction, type Receipt } from "../receipt";
import { findDuplicate, isValidBelgianVat, validateExtraction, vatTotals } from "../validation";
import samples from "../../../server/utils/samples.json";

const today = new Date("2026-12-06T12:00:00");

function receipt(over: Partial<Extraction>): Extraction {
  return { ...emptyExtraction(), merchant: "Shop", date: "2026-12-01", total: 12.1, vatLines: [{ rate: 21, base: 10, vat: 2.1 }], ...over };
}

describe("isValidBelgianVat", () => {
  it("accepts numbers with a valid mod-97 checksum, with or without formatting", () => {
    expect(isValidBelgianVat("BE0456.789.133")).toBe(true);
    expect(isValidBelgianVat("be 0456789133")).toBe(true);
    expect(isValidBelgianVat("456789133")).toBe(true);
  });
  it("rejects a misread digit", () => {
    expect(isValidBelgianVat("BE0456.789.134")).toBe(false);
    expect(isValidBelgianVat("BE0123")).toBe(false);
  });
});

describe("validateExtraction", () => {
  it("passes a consistent receipt", () => {
    expect(validateExtraction(receipt({}), today)).toEqual([]);
  });
  it("flags VAT lines that do not add up to the total", () => {
    const flags = validateExtraction(receipt({ total: 15 }), today);
    expect(flags).toContainEqual(expect.objectContaining({ field: "vat", level: "error" }));
  });
  it("tolerates a cent of rounding", () => {
    expect(validateExtraction(receipt({ total: 12.11 }), today)).toEqual([]);
  });
  it("flags non-Belgian rates and wrong VAT for a base", () => {
    const flags = validateExtraction(
      receipt({ total: 23.1, vatLines: [{ rate: 19, base: 10, vat: 1.9 }, { rate: 21, base: 10, vat: 1.2 }] }),
      today,
    );
    expect(flags.map((f) => f.message).join(" ")).toMatch(/19% is not a Belgian VAT rate/);
    expect(flags.map((f) => f.message).join(" ")).toMatch(/VAT at 21% does not match/);
  });
  it("flags missing fields and future dates", () => {
    const flags = validateExtraction({ ...emptyExtraction(), date: "2027-03-01" }, today);
    const fields = flags.map((f) => f.field);
    expect(fields).toEqual(expect.arrayContaining(["merchant", "date", "total"]));
  });
});

describe("bundled samples", () => {
  it("are internally consistent", () => {
    for (const s of Object.values(samples) as Extraction[]) {
      expect(validateExtraction(s, today)).toEqual([]);
      expect(vatTotals(s.vatLines).gross).toBeCloseTo(s.total!, 2);
    }
  });
});

describe("findDuplicate", () => {
  const base = { ...receipt({}), status: "approved", fileName: "a.jpg", fileType: "image/jpeg", source: "ai", createdAt: 1, updatedAt: 1 } as const;
  it("matches the same file or the same merchant, date and total", () => {
    const a: Receipt = { ...base, id: "a", fileHash: "x" };
    const sameFile: Receipt = { ...base, id: "b", fileHash: "x", merchant: "Other" };
    const sameData: Receipt = { ...base, id: "c", fileHash: "y" };
    const different: Receipt = { ...base, id: "d", fileHash: "z", total: 99 };
    expect(findDuplicate(sameFile, [a])?.id).toBe("a");
    expect(findDuplicate(sameData, [a])?.id).toBe("a");
    expect(findDuplicate(different, [a])).toBeUndefined();
  });
});

describe("extraction schema", () => {
  it("converts to an Anthropic structured-output format", async () => {
    const { zodOutputFormat } = await import("@anthropic-ai/sdk/helpers/zod");
    const { extractionSchema } = await import("../receipt");
    expect(() => zodOutputFormat(extractionSchema)).not.toThrow();
  });
});
