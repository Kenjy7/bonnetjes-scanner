import { Suspense } from "react";
import Link from "next/link";
import { ReceiptText } from "lucide-react";
import { AiStatus } from "./AiStatus";
import { NavLinks } from "./NavLinks";

export function Header() {
  return (
    <header className="border-line bg-card/80 sticky top-0 z-10 border-b backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:gap-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="bg-accent flex size-7 items-center justify-center rounded-md text-white">
            <ReceiptText className="size-4" aria-hidden />
          </span>
          <span className="hidden sm:inline">Bonnetjes</span>
        </Link>
        <Suspense fallback={<nav aria-label="Main" className="h-8 flex-1" />}>
          <NavLinks />
        </Suspense>
        <div className="ml-auto">
          <AiStatus />
        </div>
      </div>
    </header>
  );
}
