import type { PostingContext } from "./context.ts";
import type { SystemAccountKey } from "../accounts/systemAccounts.ts";

interface Identified {
  id?: unknown;
}

export interface ContextRows {
  accounts: readonly (Identified & { systemKey?: unknown })[];
  paymentMethods: readonly (Identified & { accountId?: unknown })[];
  expenseCategories: readonly (Identified & { accountId?: unknown })[];
  postedBy?: string;
  branchId?: string;
}

const pairs = (rows: readonly (Identified & { accountId?: unknown })[]): Record<string, string> =>
  Object.fromEntries(rows.filter((row) => typeof row.accountId === "string").map((row) => [String(row.id), String(row.accountId)]));

export const postingContextFrom = ({ accounts, paymentMethods, expenseCategories, postedBy, branchId }: ContextRows): PostingContext => ({
  accounts: Object.fromEntries(
    accounts.filter((row) => typeof row.systemKey === "string" && row.systemKey !== "").map((row) => [String(row.systemKey), String(row.id)]),
  ) as Partial<Record<SystemAccountKey, string>>,
  paymentMethodAccounts: pairs(paymentMethods),
  expenseCategoryAccounts: pairs(expenseCategories),
  ...(postedBy ? { postedBy } : {}),
  ...(branchId ? { branchId } : {}),
});
