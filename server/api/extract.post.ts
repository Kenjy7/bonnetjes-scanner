import { extractWithClaude, IMAGE_TYPES, isAiConfigured } from "../utils/claude";
import { extractDemo } from "../utils/demo";

const MAX_BYTES = 8 * 1024 * 1024;
const ACCEPTED: string[] = [...IMAGE_TYPES, "application/pdf"];

export default defineEventHandler(async (event) => {
  const fail = (status: number, code: string, message: string) => {
    setResponseStatus(event, status);
    return { error: { code, message } };
  };

  const parts = await readMultipartFormData(event).catch(() => undefined);
  const file = parts?.find((p) => p.name === "file" && p.filename);
  if (!file) return fail(400, "no_file", 'Send the receipt as multipart field "file".');

  const type = file.type ?? "";
  if (!ACCEPTED.includes(type)) return fail(415, "unsupported_type", "Use a JPG, PNG, WebP, GIF or PDF.");
  if (file.data.length > MAX_BYTES) return fail(413, "too_large", "Files up to 8 MB.");

  if (!isAiConfigured()) {
    const { extraction, matched } = await extractDemo(file.data);
    return { extraction, source: matched ? "demo" : "manual" };
  }

  try {
    const extraction = await extractWithClaude(file.data, type);
    return { extraction, source: "ai" };
  } catch (err) {
    console.error("[extract] failed", err);
    return fail(502, "extraction_failed", "Could not read this receipt automatically. You can still fill it in by hand.");
  }
});
