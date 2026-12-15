import type { VoucherKind } from "@orderup/domain";

const KIND_LABELS: Record<VoucherKind, string> = {
  sale: "Sale",
  sale_return: "Sale return",
  purchase: "Bill",
  purchase_return: "Purchase return",
  payment_received: "Payment received",
  payment_made: "Payment made",
  expense: "Expense",
  opening_balance: "Opening balance",
  journal: "Adjustment",
  cheque: "Cheque",
  instalment: "Instalment",
  stock: "Stock",
  cash: "Cash",
  reversal: "Reversal",
};

const TABLE_LABELS: Readonly<Record<string, string>> = {
  sales: "Sale",
  purchases: "Bill",
  sale_returns: "Sale return",
  purchase_returns: "Purchase return",
  opening_balances: "Opening balance",
  expenses: "Expense",
  instalment_dues: "Instalment",
};

export const kindLabel = (kind: VoucherKind | undefined): string => (kind ? KIND_LABELS[kind] : "Entry");

export const documentLabel = (table: string): string => TABLE_LABELS[table] ?? "Document";
