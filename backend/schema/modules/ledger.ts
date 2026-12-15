import { column, index, table } from "@orderup/sync";
import { documentHeader, documentIndexes, recent } from "../shared.ts";

export const VOUCHER_KINDS = [
  "sale",
  "sale_return",
  "purchase",
  "purchase_return",
  "payment_received",
  "payment_made",
  "expense",
  "opening_balance",
  "journal",
  "cheque",
  "instalment",
  "stock",
  "cash",
  "reversal",
] as const;

export default [
  table({
    name: "vouchers",
    module: "ledger",
    policy: "append",
    origin: "server",
    locked: true,
    columns: [
      column.text("number", { required: true, size: 40 }),
      column.date("date", { required: true }),
      column.enum("kind", VOUCHER_KINDS, { required: true }),
      column.text("sourceTable", { required: true, size: 40 }),
      column.text("sourceId", { required: true, size: 36 }),
      column.ref("branchId", "branches"),
      column.text("narration", { size: 500 }),
      column.ref("reversesVoucherId", "vouchers"),
      column.ref("postedBy", "staff"),
    ],
    indexes: [index("by_source", ["sourceTable", "sourceId"]), index("by_date", ["date"])],
  }),
  table({
    name: "voucher_lines",
    module: "ledger",
    policy: "append",
    origin: "server",
    locked: true,
    parent: { table: "vouchers", column: "voucherId" },
    columns: [
      column.ref("voucherId", "vouchers", { required: true }),
      column.ref("accountId", "accounts", { required: true }),
      column.ref("partyId", "parties"),
      column.money("debit", { required: true, defaultValue: 0 }),
      column.money("credit", { required: true, defaultValue: 0 }),
      column.date("date", { required: true }),
      column.text("reference", { size: 80 }),
      column.date("dueDate"),
      column.integer("position", { required: true, defaultValue: 0 }),
    ],
    indexes: [index("by_voucher", ["voucherId"]), index("by_party_date", ["partyId", "date"]), index("by_account_date", ["accountId", "date"])],
  }),
  table({
    name: "reversals",
    module: "ledger",
    policy: "document",
    scope: recent(180),
    columns: [
      ...documentHeader(),
      column.text("sourceTable", { required: true, size: 40 }),
      column.text("sourceId", { required: true, size: 36 }),
      column.text("reason", { size: 255 }),
    ],
    indexes: [...documentIndexes(), index("by_source", ["sourceTable", "sourceId"], true)],
  }),
];
