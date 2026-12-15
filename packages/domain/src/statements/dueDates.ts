import { addDays } from "../dates.ts";
import type { Optional } from "../types/rows.ts";

export interface DatedAmount {
  partyId?: Optional<string>;
  date: string;
  dueDate?: Optional<string>;
  termsDays?: Optional<number>;
}

export type TermsByParty = Readonly<Record<string, number>>;

export const dueDateOf = (item: DatedAmount, termsByParty: TermsByParty = {}): string =>
  item.dueDate ?? addDays(item.date, item.termsDays ?? (item.partyId ? termsByParty[item.partyId] : undefined) ?? 0);
