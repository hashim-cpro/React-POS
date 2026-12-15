import { allocatedTo, type AllocatedAmount, type TargetRef } from "../allocation/outstanding.ts";
import { daysBetween } from "../dates.ts";
import type { Optional } from "../types/rows.ts";
import { dueDateOf, type DatedAmount, type TermsByParty } from "./dueDates.ts";

export interface OpenDocument extends TargetRef, DatedAmount {
  number: string;
  reference?: Optional<string>;
  amount: number;
}

export interface UnpaidDocument extends OpenDocument {
  paid: number;
  remaining: number;
  dueOn: string;
  ageDays: number;
  overdueDays: number;
}

export const unpaidDocuments = (
  documents: readonly OpenDocument[],
  allocations: readonly AllocatedAmount[],
  asOf: string,
  termsByParty: TermsByParty = {},
): UnpaidDocument[] =>
  documents
    .map((document): UnpaidDocument => {
      const paid = allocatedTo(document, allocations);
      const dueOn = dueDateOf(document, termsByParty);
      return {
        ...document,
        paid,
        remaining: document.amount - paid,
        dueOn,
        ageDays: daysBetween(document.date, asOf),
        overdueDays: Math.max(0, daysBetween(dueOn, asOf)),
      };
    })
    .filter((document) => document.remaining > 0)
    .sort((first, second) => first.date.localeCompare(second.date) || first.number.localeCompare(second.number));
