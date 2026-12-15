import { InvariantError } from "../errors.ts";
import { isValidRowId } from "../ids.ts";
import { isPaisa } from "../money/paisa.ts";
import { isValidQuantity } from "../money/quantity.ts";
import type { StockMovement, VoucherLine } from "../types/ledger.ts";

export interface LedgerAmounts {
  debit: number;
  credit: number;
}

export const integerProblems = (amounts: Readonly<Record<string, number | null | undefined>>): string[] =>
  Object.entries(amounts)
    .filter(([, value]) => value !== null && value !== undefined && !isPaisa(value))
    .map(([label, value]) => `${label} must be a whole number of paisa, got ${String(value)}`);

export const balanceProblems = (lines: readonly LedgerAmounts[]): string[] => {
  const amountProblems = lines.flatMap((line, index) => [
    ...integerProblems({ [`line ${index + 1} debit`]: line.debit, [`line ${index + 1} credit`]: line.credit }),
    ...(line.debit < 0 || line.credit < 0 ? [`line ${index + 1} has a negative amount`] : []),
    ...(line.debit > 0 && line.credit > 0 ? [`line ${index + 1} has both a debit and a credit`] : []),
  ]);
  if (amountProblems.length > 0) return amountProblems;
  const debits = lines.reduce((total, line) => total + line.debit, 0);
  const credits = lines.reduce((total, line) => total + line.credit, 0);
  return debits === credits ? [] : [`debits (${debits}) do not equal credits (${credits})`];
};

const throwIfAny = (problems: readonly string[]): void => {
  if (problems.length > 0) throw new InvariantError(problems.join("; "));
};

export const assertBalanced = (lines: readonly LedgerAmounts[]): void => throwIfAny(balanceProblems(lines));

export const rowIdProblems = (ids: readonly string[]): string[] => ids.filter((id) => !isValidRowId(id)).map((id) => `"${id}" is not a valid row id`);

export const voucherLineProblems = (lines: readonly VoucherLine[]): string[] => [...balanceProblems(lines), ...rowIdProblems(lines.map((line) => line.id))];

export const movementProblems = (movements: readonly StockMovement[]): string[] => [
  ...rowIdProblems(movements.map((movement) => movement.id)),
  ...movements.flatMap((movement) => [
    ...integerProblems({ [`movement ${movement.id} unit cost`]: movement.unitCost }),
    ...(isValidQuantity(movement.quantity) ? [] : [`movement ${movement.id} has an invalid quantity`]),
  ]),
];

export const assertValidPosting = (lines: readonly VoucherLine[], movements: readonly StockMovement[]): void =>
  throwIfAny([...voucherLineProblems(lines), ...movementProblems(movements)]);

export interface OwedTarget {
  targetTable: string;
  targetId: string;
  owed: number;
}

export interface AllocationAmount {
  targetTable: string;
  targetId: string;
  amount: number;
}

export const targetKey = (target: { targetTable: string; targetId: string }): string => `${target.targetTable}:${target.targetId}`;

export const allocationProblems = (allocations: readonly AllocationAmount[], targets: readonly OwedTarget[], available: number): string[] => {
  const owed = new Map(targets.map((target) => [targetKey(target), target.owed]));
  const allocated = new Map<string, number>();
  allocations.forEach((allocation) => allocated.set(targetKey(allocation), (allocated.get(targetKey(allocation)) ?? 0) + allocation.amount));
  const amountProblems = allocations.flatMap((allocation) => [
    ...integerProblems({ [`allocation to ${targetKey(allocation)}`]: allocation.amount }),
    ...(allocation.amount > 0 ? [] : [`allocation to ${targetKey(allocation)} must be more than zero`]),
  ]);
  const targetProblems = [...allocated].flatMap(([key, amount]) => {
    const stillOwed = owed.get(key);
    if (stillOwed === undefined) return [`${key} is not an open document for this party`];
    return amount > stillOwed ? [`allocation to ${key} (${amount}) is more than it still owes (${stillOwed})`] : [];
  });
  const total = allocations.reduce((sum, allocation) => sum + allocation.amount, 0);
  const totalProblems = total > available ? [`allocations (${total}) are more than the payment (${available})`] : [];
  return [...amountProblems, ...targetProblems, ...totalProblems];
};

export const assertAllocationsWithinOwed = (allocations: readonly AllocationAmount[], targets: readonly OwedTarget[], available: number): void =>
  throwIfAny(allocationProblems(allocations, targets, available));
