export const SYSTEM_ACCOUNTS = [
  "cash",
  "bank",
  "jazzcash",
  "easypaisa",
  "cheques_in_hand",
  "receivables",
  "supplier_advances",
  "inventory",
  "payables",
  "cheques_issued",
  "sales_tax_payable",
  "customer_advances",
  "owner_capital",
  "owner_drawings",
  "opening_balances",
  "sales",
  "markup_income",
  "discount_received",
  "other_income",
  "cost_of_goods_sold",
  "discount_allowed",
  "bad_debts",
  "cash_short_over",
  "stock_adjustments",
  "bank_charges",
] as const;

export type SystemAccountKey = (typeof SYSTEM_ACCOUNTS)[number];

export const ACCOUNT_KINDS = ["asset", "liability", "equity", "income", "expense"] as const;

export type AccountKind = (typeof ACCOUNT_KINDS)[number];

export const PARTY_ACCOUNTS: readonly SystemAccountKey[] = ["receivables", "payables", "customer_advances", "supplier_advances"];
