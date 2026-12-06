"use client";

import { useSyncExternalStore } from "react";
import { currentMonthKey } from "./stats";

const noop = () => () => {};

/**
 * The current month as "YYYY-MM", or null during prerender. Reading the clock
 * only on the client keeps the prerendered shell identical for every visit.
 */
export function useCurrentMonth(): string | null {
  return useSyncExternalStore(noop, () => currentMonthKey(), () => null);
}
