"use client";

import { saveReceipt } from "./db";
import { extractionSchema, type Receipt } from "./receipt";

const MAX_SIDE = 2000;

export async function sha256Hex(blob: Blob): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Phone photos are often 4000px+ and several MB. Scale big images down to
 * 2000px on the long side before sending: still sharp enough to read, and
 * far fewer tokens. Small images and PDFs pass through untouched.
 */
export async function prepareForUpload(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 3 * 1024 * 1024) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.88),
  );
}

export class UploadError extends Error {}

/** Extract one file and store it as a receipt that needs review. */
export async function scanFile(file: File): Promise<Receipt> {
  // Hash the original so the same photo uploaded twice is recognised,
  // even though the resized copy differs per upload.
  const fileHash = await sha256Hex(file);
  const prepared = await prepareForUpload(file);
  const body = new FormData();
  body.append("file", prepared, file.name);

  const res = await fetch("/api/extract", { method: "POST", body });
  const json: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const msg =
      (json as { error?: { message?: string } } | null)?.error?.message ??
      `Upload failed (${res.status}).`;
    throw new UploadError(msg);
  }
  const { extraction, source } = json as { extraction: unknown; source: Receipt["source"] };
  const parsed = extractionSchema.parse(extraction);

  const now = Date.now();
  const receipt: Receipt = {
    ...parsed,
    id: crypto.randomUUID(),
    status: "needs_review",
    fileName: file.name,
    fileType: prepared.type || file.type,
    fileHash,
    source,
    createdAt: now,
    updatedAt: now,
  };
  await saveReceipt(receipt, prepared);
  return receipt;
}

export async function scanSample(name: string): Promise<Receipt> {
  const res = await fetch(`/samples/${name}`);
  const blob = await res.blob();
  return scanFile(new File([blob], name, { type: blob.type || "image/png" }));
}
