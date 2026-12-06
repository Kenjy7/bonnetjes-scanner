import { NextResponse } from "next/server";
import { extractWithClaude, IMAGE_TYPES, isAiConfigured } from "@/lib/extract/claude";
import { extractDemo } from "@/lib/extract/demo";

const MAX_BYTES = 8 * 1024 * 1024;
const ACCEPTED = [...IMAGE_TYPES, "application/pdf"] as string[];

function error(code: string, message: string, status: number) {
  return NextResponse.json({ error: { code, message } }, { status });
}

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return error("no_file", "Send the receipt as multipart field \"file\".", 400);
  }
  if (!ACCEPTED.includes(file.type)) {
    return error("unsupported_type", "Use a JPG, PNG, WebP, GIF or PDF.", 415);
  }
  if (file.size > MAX_BYTES) {
    return error("too_large", "Files up to 8 MB.", 413);
  }

  const data = Buffer.from(await file.arrayBuffer());

  if (!isAiConfigured()) {
    const { extraction, matched } = await extractDemo(data);
    return NextResponse.json({ extraction, source: matched ? "demo" : "manual" });
  }

  try {
    const extraction = await extractWithClaude(data, file.type);
    return NextResponse.json({ extraction, source: "ai" });
  } catch (err) {
    console.error("[extract] failed", err);
    return error(
      "extraction_failed",
      "Could not read this receipt automatically. You can still fill it in by hand.",
      502,
    );
  }
}
