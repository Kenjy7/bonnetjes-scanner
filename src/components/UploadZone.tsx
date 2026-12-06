"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Camera, CheckCircle2, CircleAlert, Loader2, Upload } from "lucide-react";
import { scanFile, scanSample } from "@/lib/upload";

interface Job {
  key: string;
  name: string;
  state: "scanning" | "done" | "error";
  receiptId?: string;
  error?: string;
}

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,application/pdf";
export const SAMPLES = [
  { file: "bakkerij-zonnebloem.png", label: "Bakery" },
  { file: "tankstation-de-ring.png", label: "Fuel station" },
  { file: "brasserie-het-anker.png", label: "Restaurant" },
];

export function UploadZone() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);

  function run(name: string, task: () => Promise<{ id: string }>) {
    const key = crypto.randomUUID();
    setJobs((j) => [{ key, name, state: "scanning" }, ...j]);
    task()
      .then((r) =>
        setJobs((j) => j.map((x) => (x.key === key ? { ...x, state: "done", receiptId: r.id } : x))),
      )
      .catch((err: unknown) =>
        setJobs((j) =>
          j.map((x) =>
            x.key === key
              ? { ...x, state: "error", error: err instanceof Error ? err.message : "Upload failed." }
              : x,
          ),
        ),
      );
  }

  function handleFiles(list: FileList | null) {
    if (!list) return;
    for (const file of Array.from(list)) run(file.name, () => scanFile(file));
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
          dragging ? "border-accent bg-accent-soft" : "border-line bg-card"
        }`}
      >
        <div className="bg-accent-soft text-accent flex size-12 items-center justify-center rounded-full">
          <Upload className="size-6" aria-hidden />
        </div>
        <div>
          <p className="text-lg font-semibold">Drop receipts here</p>
          <p className="text-muted mt-1 text-sm">
            Photos or PDFs, several at once. AI reads merchant, date, total and VAT per rate.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="bg-accent rounded-lg px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Choose files
          </button>
          <button
            type="button"
            onClick={() => cameraInput.current?.click()}
            className="border-line hover:bg-paper inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium sm:hidden"
          >
            <Camera className="size-4" aria-hidden /> Take photo
          </button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          aria-label="Choose receipt files"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={cameraInput}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          aria-label="Take a photo of a receipt"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <div className="text-muted flex flex-wrap items-center gap-2 text-sm">
        <span>No receipt at hand? Try a sample:</span>
        {SAMPLES.map((s) => (
          <button
            key={s.file}
            type="button"
            onClick={() => run(s.file, () => scanSample(s.file))}
            className="border-line bg-card hover:border-accent hover:text-accent rounded-full border px-3 py-1"
          >
            {s.label}
          </button>
        ))}
      </div>

      {jobs.length > 0 && (
        <ul className="border-line bg-card divide-line divide-y rounded-xl border" aria-live="polite">
          {jobs.map((j) => (
            <li key={j.key} className="flex items-center gap-3 px-4 py-3 text-sm">
              {j.state === "scanning" && <Loader2 className="text-muted size-4 animate-spin" aria-hidden />}
              {j.state === "done" && <CheckCircle2 className="text-accent size-4" aria-hidden />}
              {j.state === "error" && <CircleAlert className="text-danger size-4" aria-hidden />}
              <span className="min-w-0 flex-1 truncate">{j.name}</span>
              {j.state === "scanning" && <span className="text-muted">Reading…</span>}
              {j.state === "error" && <span className="text-danger">{j.error}</span>}
              {j.state === "done" && j.receiptId && (
                <Link href={`/receipts/${j.receiptId}`} className="text-accent font-medium hover:underline">
                  Review →
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
