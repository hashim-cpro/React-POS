import { addDays, addMonths } from "../dates.ts";
import { instalmentDueIdFor } from "../ids.ts";
import { splitAmount } from "../money/split.ts";
import type { InstalmentDue, InstalmentPlan } from "../types/money.ts";

export type SchedulePlan = Pick<InstalmentPlan, "id" | "totalAmount" | "downPayment" | "instalmentCount" | "frequency" | "firstDueDate">;

const FREQUENCY_DAYS = { weekly: 7, fortnightly: 14 } as const;

export const nthDueDate = (plan: Pick<SchedulePlan, "frequency" | "firstDueDate">, index: number): string =>
  plan.frequency === "monthly" ? addMonths(plan.firstDueDate, index) : addDays(plan.firstDueDate, FREQUENCY_DAYS[plan.frequency] * index);

export const financedAmount = (plan: Pick<SchedulePlan, "totalAmount" | "downPayment">): number => plan.totalAmount - plan.downPayment;

export const instalmentSchedule = (plan: SchedulePlan): InstalmentDue[] =>
  splitAmount(financedAmount(plan), plan.instalmentCount).map((amount, index) => ({
    id: instalmentDueIdFor(plan.id, index + 1),
    planId: plan.id,
    sequence: index + 1,
    dueDate: nthDueDate(plan, index),
    amount,
  }));
