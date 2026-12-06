import { z } from "zod";

export const CATEGORIES = [
  "Meals & drinks",
  "Groceries",
  "Fuel & transport",
  "Parking",
  "Accommodation",
  "Office supplies",
  "Software & subscriptions",
  "Hardware",
  "Phone & internet",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const PAYMENT_METHODS = ["card", "cash", "bank transfer", "other", "unknown"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** Belgian VAT rates. 0% covers exempt items. */
export const VAT_RATES = [0, 6, 12, 21] as const;

export const vatLineSchema = z.object({
  rate: z.number().describe("VAT rate in percent, e.g. 21"),
  base: z.number().describe("Amount excluding VAT for this rate, in euro"),
  vat: z.number().describe("VAT amount for this rate, in euro"),
});
export type VatLine = z.infer<typeof vatLineSchema>;

export const lineItemSchema = z.object({
  description: z.string(),
  quantity: z.number().nullable(),
  total: z.number().nullable().describe("Line total including VAT, in euro"),
});
export type LineItem = z.infer<typeof lineItemSchema>;

/** Fields the extractor fills in. Every field can be null when unreadable. */
export const extractionSchema = z.object({
  merchant: z.string().nullable(),
  merchantVat: z
    .string()
    .nullable()
    .describe("Merchant VAT number as printed, e.g. BE0123.456.789"),
  date: z.string().nullable().describe("Purchase date as YYYY-MM-DD"),
  currency: z.string().nullable().describe("ISO 4217 code, e.g. EUR"),
  total: z.number().nullable().describe("Grand total including VAT"),
  vatLines: z.array(vatLineSchema),
  paymentMethod: z.enum(PAYMENT_METHODS),
  category: z.enum(CATEGORIES),
  lineItems: z.array(lineItemSchema),
  confidence: z
    .object({
      merchant: z.number(),
      date: z.number(),
      total: z.number(),
      vat: z.number(),
    })
    .describe("Your confidence per field group, from 0 to 1"),
  notes: z
    .string()
    .nullable()
    .describe("Anything unclear: damaged print, handwritten amounts, foreign currency"),
});
export type Extraction = z.infer<typeof extractionSchema>;

export type ReceiptStatus = "needs_review" | "approved";

export interface Receipt extends Extraction {
  id: string;
  status: ReceiptStatus;
  fileName: string;
  fileType: string;
  /** SHA-256 of the original file, used to catch the same upload twice. */
  fileHash: string;
  source: "ai" | "demo" | "manual";
  createdAt: number;
  updatedAt: number;
}

export function emptyExtraction(): Extraction {
  return {
    merchant: null,
    merchantVat: null,
    date: null,
    currency: "EUR",
    total: null,
    vatLines: [],
    paymentMethod: "unknown",
    category: "Other",
    lineItems: [],
    confidence: { merchant: 0, date: 0, total: 0, vat: 0 },
    notes: null,
  };
}
