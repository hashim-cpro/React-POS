import type { OpenTarget, PostingContext } from "@orderup/domain";
import type { DocumentStore, Row } from "../shared/store.ts";

const text = (value: Row[string] | undefined): string => (typeof value === "string" ? value : "");
const amount = (value: Row[string] | undefined): number => (typeof value === "number" ? value : 0);

export const loadPostingContext = async (store: DocumentStore, postedBy: string | undefined): Promise<PostingContext> => {
  const [accounts, methods, categories] = await Promise.all([store.all("accounts"), store.all("payment_methods"), store.all("expense_categories")]);
  return {
    accounts: Object.fromEntries(accounts.filter((row) => row["systemKey"]).map((row) => [text(row["systemKey"]), text(row["id"])])),
    paymentMethodAccounts: Object.fromEntries(methods.map((row) => [text(row["id"]), text(row["accountId"])])),
    expenseCategoryAccounts: Object.fromEntries(categories.map((row) => [text(row["id"]), text(row["accountId"])])),
    ...(postedBy ? { postedBy } : {}),
  };
};

type TargetTable = OpenTarget["targetTable"];

const OWED: Readonly<Record<TargetTable, (row: Row) => number>> = {
  sales: (row) => amount(row["total"]) - amount(row["paidAmount"]),
  purchases: (row) => amount(row["total"]) - amount(row["paidAmount"]),
  sale_returns: (row) => amount(row["total"]) - amount(row["refundAmount"]),
  purchase_returns: (row) => amount(row["total"]) - amount(row["refundAmount"]),
  instalment_dues: (row) => amount(row["amount"]),
  opening_balances: (row) => amount(row["amount"]),
  expenses: (row) => (row["methodId"] ? 0 : amount(row["amount"]) + amount(row["taxAmount"])),
};

const isActive = (row: Row) => row["status"] === undefined || row["status"] === "posted";

export const loadOpenTargets = async (store: DocumentStore, allocations: readonly Row[]): Promise<OpenTarget[]> => {
  const tables = [...new Set(allocations.map((allocation) => text(allocation["targetTable"]) as TargetTable))].filter((table) => table in OWED);
  const groups = await Promise.all(
    tables.map(async (table) => {
      const wanted = allocations.filter((allocation) => allocation["targetTable"] === table);
      const ids = wanted.map((allocation) => text(allocation["targetId"]));
      const [targets, previous] = await Promise.all([store.byIds(table, ids), store.where("payment_allocations", "targetId", ids)]);
      const payments = await store.byIds("payments", [...new Set(previous.map((row) => text(row["paymentId"])))]);
      const livePayments = new Set(payments.filter(isActive).map((row) => text(row["id"])));
      return targets.filter(isActive).map((target) => {
        const paid = previous
          .filter((row) => row["targetId"] === target["id"] && livePayments.has(text(row["paymentId"])))
          .reduce((total, row) => total + amount(row["amount"]), 0);
        return {
          targetTable: table,
          targetId: text(target["id"]),
          date: text(target["date"] ?? target["dueDate"]),
          dueDate: typeof target["dueDate"] === "string" ? target["dueDate"] : null,
          owed: OWED[table](target) - paid,
          partyId: typeof target["partyId"] === "string" ? target["partyId"] : null,
        };
      });
    }),
  );
  return groups.flat();
};
