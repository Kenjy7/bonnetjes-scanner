import { CATEGORIES } from "#shared/utils/receipt";

export const EXTRACTION_PROMPT = `You read receipts and invoices for expense tracking, mostly from Belgium.

Extract the fields of the schema from the attached document.

Rules:
- Amounts are in euro unless the receipt clearly shows another currency. Use a dot as decimal separator in the output, even when the receipt uses a comma (12,50 becomes 12.5).
- Dates on Belgian receipts are day-first (05/03/2026 is 5 March 2026). Output YYYY-MM-DD.
- "BTW", "TVA" and "VAT" all mean VAT. Belgian rates are 0, 6, 12 and 21 percent. Give one vatLine per rate with its base (excl. VAT) and VAT amount. If the receipt only shows totals per rate including VAT, compute base and VAT from them.
- "Totaal", "Total", "Te betalen" is the grand total including VAT.
- merchantVat is the seller's VAT or enterprise number (BE0xxx.xxx.xxx), not a card or receipt number.
- category must be one of: ${CATEGORIES.join(", ")}.
- Use null for anything you cannot read. Never guess numbers: a null is better than a wrong amount.
- Lower the confidence for a field group when the print is faded, cut off, handwritten or ambiguous, and say why in notes.`;
