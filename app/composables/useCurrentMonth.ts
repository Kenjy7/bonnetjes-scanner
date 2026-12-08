import { currentMonthKey } from "#shared/utils/stats";

/** The current month as "YYYY-MM". The app renders on the client, so the clock is the visitor's. */
export function useCurrentMonth(): string {
  return currentMonthKey();
}
