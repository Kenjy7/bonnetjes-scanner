"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ReceiptPreview } from "./ReceiptPreview";
import { ReviewForm } from "./ReviewForm";
import { useReceipts } from "@/lib/use-receipts";

export function ReviewScreen() {
  const { id } = useParams<{ id: string }>();
  const receipts = useReceipts();
  const receipt = receipts?.find((r) => r.id === id);
  const queue = receipts?.filter((r) => r.status === "needs_review") ?? [];
  const position = queue.findIndex((r) => r.id === id);

  if (receipts === null) {
    return <div className="bg-card border-line h-96 animate-pulse rounded-xl border" />;
  }
  if (!receipt) {
    return (
      <div className="space-y-3 py-16 text-center">
        <p className="text-lg font-semibold">Receipt not found</p>
        <p className="text-muted text-sm">It may have been deleted, or it was scanned in another browser.</p>
        <Link href="/receipts" className="text-accent text-sm hover:underline">
          Back to receipts
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/receipts" className="text-muted hover:text-ink inline-flex items-center gap-1 text-sm">
          <ArrowLeft className="size-4" aria-hidden /> Receipts
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">{receipt.merchant ?? receipt.fileName}</h1>
        {position >= 0 && (
          <span className="text-muted text-sm">
            {position + 1} of {queue.length} to review
          </span>
        )}
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="lg:sticky lg:top-20 lg:self-start">
          <ReceiptPreview id={receipt.id} name={receipt.fileName} />
        </div>
        {/* key: reset the form when moving to the next receipt */}
        <ReviewForm key={receipt.id} initial={receipt} all={receipts} />
      </div>
    </div>
  );
}
