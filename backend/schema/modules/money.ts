import { column, index, table } from "@orderup/sync";
import { active, documentHeader, documentIndexes, named, recent } from "../shared.ts";

export const ACCOUNT_KINDS = ["asset", "liability", "equity", "income", "expense"] as const;

export const ALLOCATION_TARGETS = ["sales", "purchases", "sale_returns", "purchase_returns", "instalment_dues", "opening_balances", "expenses"] as const;

export default [
  table({
    name: "accounts",
    module: "money",
    policy: "record",
    locked: true,
    columns: [
      column.text("code", { required: true, size: 20 }),
      ...named(),
      column.enum("kind", ACCOUNT_KINDS, { required: true }),
      column.text("systemKey", { size: 40 }),
      column.ref("parentId", "accounts"),
      active(),
    ],
    indexes: [index("by_code", ["code"], true), index("by_system_key", ["systemKey"])],
  }),
  table({
    name: "payment_methods",
    module: "money",
    policy: "record",
    columns: [
      column.text("name", { required: true, size: 60 }),
      column.enum("kind", ["cash", "bank", "wallet", "cheque", "card"], { required: true }),
      column.ref("accountId", "accounts", { required: true }),
      column.integer("position", { required: true, defaultValue: 0 }),
      active(),
    ],
  }),
  table({
    name: "payments",
    module: "money",
    policy: "document",
    scope: recent(400),
    columns: [
      ...documentHeader(),
      column.enum("direction", ["received", "made"], { required: true }),
      column.ref("partyId", "parties", { required: true }),
      column.ref("methodId", "payment_methods", { required: true }),
      column.money("amount", { required: true }),
      column.ref("chequeId", "cheques"),
      column.text("reference", { size: 80 }),
    ],
    indexes: [...documentIndexes(), index("by_party", ["partyId"])],
  }),
  table({
    name: "payment_allocations",
    module: "money",
    policy: "document",
    parent: { table: "payments", column: "paymentId" },
    columns: [
      column.ref("paymentId", "payments", { required: true }),
      column.enum("targetTable", ALLOCATION_TARGETS, { required: true }),
      column.text("targetId", { required: true, size: 36 }),
      column.money("amount", { required: true }),
    ],
    indexes: [index("by_payment", ["paymentId"]), index("by_target", ["targetTable", "targetId"])],
  }),
  table({ name: "expense_categories", module: "money", policy: "record", columns: [...named(), column.ref("accountId", "accounts", { required: true }), active()] }),
  table({
    name: "expenses",
    module: "money",
    policy: "document",
    scope: recent(400),
    columns: [
      ...documentHeader(),
      column.ref("categoryId", "expense_categories", { required: true }),
      column.money("amount", { required: true }),
      column.money("taxAmount", { required: true, defaultValue: 0 }),
      column.ref("methodId", "payment_methods"),
      column.ref("partyId", "parties"),
      column.text("reference", { size: 80 }),
      column.date("dueDate"),
      column.enum("repeats", ["none", "weekly", "monthly", "yearly"], { required: true, defaultValue: "none" }),
    ],
    indexes: [...documentIndexes(), index("by_category", ["categoryId"])],
  }),
  table({
    name: "opening_balances",
    module: "money",
    policy: "document",
    columns: [
      ...documentHeader(),
      column.ref("partyId", "parties", { required: true }),
      column.enum("side", ["receivable", "payable"], { required: true }),
      column.money("amount", { required: true }),
      column.date("dueDate"),
    ],
    indexes: [...documentIndexes(), index("by_party", ["partyId"])],
  }),
  table({
    name: "journal_entries",
    module: "money",
    policy: "document",
    scope: recent(400),
    columns: [...documentHeader(), column.enum("kind", ["general", "write_off", "correction", "owner_drawing", "capital"], { required: true })],
    indexes: documentIndexes(),
  }),
  table({
    name: "journal_entry_lines",
    module: "money",
    policy: "document",
    parent: { table: "journal_entries", column: "entryId" },
    columns: [
      column.ref("entryId", "journal_entries", { required: true }),
      column.ref("accountId", "accounts", { required: true }),
      column.ref("partyId", "parties"),
      column.money("debit", { required: true, defaultValue: 0 }),
      column.money("credit", { required: true, defaultValue: 0 }),
      column.text("memo", { size: 255 }),
    ],
    indexes: [index("by_entry", ["entryId"])],
  }),
];
