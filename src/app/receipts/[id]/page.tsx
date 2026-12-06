import { Suspense } from "react";
import { ReviewScreen } from "@/components/ReviewScreen";

export default function ReviewPage() {
  return (
    <Suspense fallback={<div className="bg-card border-line h-96 animate-pulse rounded-xl border" />}>
      <ReviewScreen />
    </Suspense>
  );
}
