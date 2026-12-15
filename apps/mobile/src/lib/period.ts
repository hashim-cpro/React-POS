import { addMonths } from "@orderup/domain";
import { formatDate } from "./dates.ts";

export const EARLIEST_DATE = "0001-01-01";

export const PERIOD_PRESETS = ["settled", "sixMonths", "year", "all"] as const;

export type PeriodPreset = (typeof PERIOD_PRESETS)[number];

export const PERIOD_LABELS: Record<PeriodPreset, string> = { settled: "Since settled", sixMonths: "6 months", year: "This year", all: "All" };

export interface Period {
  from: string;
  to: string;
}

export interface BalancePoint {
  date: string;
  runningBalance: number;
}

const SIX_MONTHS_BACK = -6;

export const lastSettledDate = (entries: readonly BalancePoint[]): string | null => {
  for (let index = entries.length - 2; index >= 0; index -= 1) {
    const entry = entries[index];
    const next = entries[index + 1];
    if (entry && next && entry.runningBalance === 0 && next.date > entry.date) return next.date;
  }
  return null;
};

const startOf: Record<PeriodPreset, (entries: readonly BalancePoint[], today: string) => string> = {
  settled: (entries, today) => lastSettledDate(entries) ?? addMonths(today, SIX_MONTHS_BACK),
  sixMonths: (_entries, today) => addMonths(today, SIX_MONTHS_BACK),
  year: (_entries, today) => `${today.slice(0, 4)}-01-01`,
  all: () => EARLIEST_DATE,
};

export const periodFor = (preset: PeriodPreset, entries: readonly BalancePoint[], today: string): Period => ({ from: startOf[preset](entries, today), to: today });

export const formatPeriodStart = (from: string): string => (from === EARLIEST_DATE ? "From the start" : formatDate(from));

export const formatPeriod = ({ from, to }: Period): string => (from === EARLIEST_DATE ? `Up to ${formatDate(to)}` : `${formatDate(from)} to ${formatDate(to)}`);
