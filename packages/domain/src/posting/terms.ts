import { addDays } from "../dates.ts";
import type { Optional } from "../types/rows.ts";

export interface CreditTerms {
  date: string;
  dueDate?: Optional<string>;
  termsDays?: Optional<number>;
}

export const creditDueDate = ({ date, dueDate, termsDays }: CreditTerms): string | null => {
  if (dueDate) return dueDate;
  return termsDays === null || termsDays === undefined ? null : addDays(date, termsDays);
};

export const MAX_REFERENCE_LENGTH = 80;

export const documentReference = (number: string, detail?: Optional<string>): string =>
  (detail ? `${number} / ${detail}` : number).slice(0, MAX_REFERENCE_LENGTH);
