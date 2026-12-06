"use client";

import { useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { useFileUrl } from "@/lib/use-receipts";

export function ReceiptPreview({ id, name }: { id: string; name: string }) {
  const { url, type } = useFileUrl(id);
  const [zoom, setZoom] = useState(false);

  if (!url) return <div className="bg-card border-line aspect-[3/4] animate-pulse rounded-xl border" />;

  if (type === "application/pdf") {
    return (
      <iframe
        src={url}
        title={`Receipt ${name}`}
        className="border-line bg-card h-[70vh] w-full rounded-xl border"
      />
    );
  }

  return (
    <div className="border-line bg-card relative overflow-hidden rounded-xl border">
      <button
        type="button"
        onClick={() => setZoom((z) => !z)}
        className="bg-card/90 border-line absolute top-2 right-2 z-10 rounded-md border p-1.5"
        aria-label={zoom ? "Zoom out" : "Zoom in"}
      >
        {zoom ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />}
      </button>
      <div className={zoom ? "max-h-[75vh] overflow-auto" : ""}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
        <img
          src={url}
          alt={`Receipt ${name}`}
          className={zoom ? "w-[180%] max-w-none" : "mx-auto max-h-[75vh] w-auto"}
        />
      </div>
    </div>
  );
}
