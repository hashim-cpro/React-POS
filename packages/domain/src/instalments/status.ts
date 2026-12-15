import { allocatedTo, type AllocatedAmount } from "../allocation/outstanding.ts";
import { daysBetween } from "../dates.ts";
import type { InstalmentDue } from "../types/money.ts";

export type DueState = "paid" | "overdue" | "due_today" | "upcoming";

export interface DueStatus {
  dueId: string;
  sequence: number;
  dueDate: string;
  amount: number;
  paid: number;
  remaining: number;
  state: DueState;
  daysOverdue: number;
}

export interface InstalmentStatus {
  dues: DueStatus[];
  paid: number;
  remaining: number;
  overdueAmount: number;
  overdueCount: number;
  nextDue: DueStatus | null;
}

const stateOf = (remaining: number, daysPastDue: number): DueState => {
  if (remaining <= 0) return "paid";
  if (daysPastDue > 0) return "overdue";
  return daysPastDue === 0 ? "due_today" : "upcoming";
};

export const instalmentStatus = (dues: readonly InstalmentDue[], allocations: readonly AllocatedAmount[], asOf: string): InstalmentStatus => {
  const statuses = [...dues]
    .sort((first, second) => first.sequence - second.sequence)
    .map((due): DueStatus => {
      const paid = allocatedTo({ targetTable: "instalment_dues", targetId: due.id }, allocations);
      const remaining = due.amount - paid;
      const daysPastDue = daysBetween(due.dueDate, asOf);
      const state = stateOf(remaining, daysPastDue);
      return { dueId: due.id, sequence: due.sequence, dueDate: due.dueDate, amount: due.amount, paid, remaining, state, daysOverdue: state === "overdue" ? daysPastDue : 0 };
    });
  const overdue = statuses.filter((status) => status.state === "overdue");
  return {
    dues: statuses,
    paid: statuses.reduce((total, status) => total + status.paid, 0),
    remaining: statuses.reduce((total, status) => total + Math.max(status.remaining, 0), 0),
    overdueAmount: overdue.reduce((total, status) => total + status.remaining, 0),
    overdueCount: overdue.length,
    nextDue: statuses.find((status) => status.state !== "paid") ?? null,
  };
};
