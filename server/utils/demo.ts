import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { emptyExtraction, extractionSchema, type Extraction } from "#shared/utils/receipt";
import samples from "./samples.json";

let sampleHashes: Map<string, Extraction> | null = null;

export function sha256(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

async function loadSampleHashes(): Promise<Map<string, Extraction>> {
  if (sampleHashes) return sampleHashes;
  const map = new Map<string, Extraction>();
  for (const [file, data] of Object.entries(samples)) {
    const buf = await readFile(path.join(process.cwd(), "public", "samples", file));
    map.set(sha256(buf), extractionSchema.parse(data));
  }
  sampleHashes = map;
  return map;
}

/**
 * Used when no ANTHROPIC_API_KEY is set. The bundled sample receipts come
 * back fully extracted, so the whole flow can be tried without a key; any
 * other file returns an empty draft to fill in by hand.
 */
export async function extractDemo(data: Buffer): Promise<{ extraction: Extraction; matched: boolean }> {
  const known = (await loadSampleHashes()).get(sha256(data));
  if (known) {
    await new Promise((r) => setTimeout(r, 900)); // feel like a real scan
    return { extraction: structuredClone(known), matched: true };
  }
  return {
    extraction: {
      ...emptyExtraction(),
      notes: "AI extraction is off (no ANTHROPIC_API_KEY). Fill in the fields by hand.",
    },
    matched: false,
  };
}
