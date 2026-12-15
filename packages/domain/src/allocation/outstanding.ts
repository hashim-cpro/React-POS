import type { AllocationTargetTable } from "../types/money.ts";

export interface TargetRef {
  targetTable: AllocationTargetTable;
  targetId: string;
}

export interface AllocatedAmount extends TargetRef {
  amount: number;
}

export const isSameTarget = (first: TargetRef, second: TargetRef): boolean => first.targetTable === second.targetTable && first.targetId === second.targetId;

export const allocatedTo = (target: TargetRef, allocations: readonly AllocatedAmount[]): number =>
  allocations.filter((allocation) => isSameTarget(allocation, target)).reduce((total, allocation) => total + allocation.amount, 0);

export const outstanding = (target: AllocatedAmount, allocations: readonly AllocatedAmount[]): number => target.amount - allocatedTo(target, allocations);
