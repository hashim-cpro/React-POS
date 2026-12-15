import { allocationIdFor } from "../ids.ts";
import { assertPaisa } from "../money/paisa.ts";
import type { PaymentAllocation } from "../types/money.ts";
import type { Optional } from "../types/rows.ts";
import { isSameTarget, type TargetRef } from "./outstanding.ts";

export interface OpenTarget extends TargetRef {
  date: string;
  dueDate?: Optional<string>;
  owed: number;
  partyId?: Optional<string>;
}

export interface AllocationRequest {
  paymentId: string;
  amount: number;
  targets: readonly OpenTarget[];
  chosen?: readonly TargetRef[];
}

export interface AllocationPlan {
  allocations: PaymentAllocation[];
  advance: number;
}

const settlementDate = (target: OpenTarget): string => target.dueDate ?? target.date;

export const oldestFirst = (first: OpenTarget, second: OpenTarget): number =>
  settlementDate(first).localeCompare(settlementDate(second)) || first.date.localeCompare(second.date) || first.targetId.localeCompare(second.targetId);

export const allocatePayment = ({ paymentId, amount, targets, chosen }: AllocationRequest): AllocationPlan => {
  assertPaisa(amount);
  const eligible = targets.filter((target) => target.owed > 0 && (!chosen || chosen.some((choice) => isSameTarget(choice, target)))).sort(oldestFirst);
  const allocations: PaymentAllocation[] = [];
  const advance = eligible.reduce((left, target) => {
    const share = Math.min(left, target.owed);
    if (share <= 0) return left;
    allocations.push({ id: allocationIdFor(paymentId, allocations.length + 1), paymentId, targetTable: target.targetTable, targetId: target.targetId, amount: share });
    return left - share;
  }, amount);
  return { allocations, advance };
};
