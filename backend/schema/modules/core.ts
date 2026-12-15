import { column, index, table } from "@orderup/sync";
import { named, recent } from "../shared.ts";

export const DOCUMENT_TYPES = [
  "sales",
  "sale_returns",
  "purchases",
  "purchase_returns",
  "payments",
  "expenses",
  "journal_entries",
  "opening_balances",
  "stock_adjustments",
  "stock_counts",
  "transfers",
  "cheque_events",
  "instalment_plans",
  "cash_counts",
  "cash_movements",
  "reversals",
] as const;

export const STAFF_ROLES = ["owner", "manager", "munshi", "cashier"] as const;

export default [
  table({
    name: "business_settings",
    module: "core",
    policy: "record",
    columns: [
      ...named(),
      column.text("phone", { size: 30 }),
      column.text("address", { size: 500 }),
      column.text("ntn", { size: 20, label: "NTN" }),
      column.text("strn", { size: 20, label: "STRN" }),
      column.text("currency", { required: true, size: 3, defaultValue: "PKR" }),
      column.integer("defaultTermsDays", { required: true, defaultValue: 0 }),
      column.boolean("allowCreditOverLimitOffline", { required: true, defaultValue: true }),
      column.text("receiptFooter", { size: 500 }),
    ],
  }),
  table({
    name: "branches",
    module: "core",
    policy: "record",
    columns: [...named(), column.text("code", { size: 10 }), column.text("phone", { size: 30 }), column.text("address", { size: 500 })],
  }),
  table({
    name: "devices",
    module: "core",
    policy: "record",
    columns: [
      column.text("name", { required: true, size: 80 }),
      column.ref("branchId", "branches"),
      column.text("numberPrefix", { required: true, size: 8 }),
      column.datetime("lastSeenAt"),
    ],
    indexes: [index("by_prefix", ["numberPrefix"], true)],
  }),
  table({
    name: "staff",
    module: "core",
    policy: "record",
    columns: [
      column.text("userId", { required: true, size: 36 }),
      column.text("name", { required: true, size: 120 }),
      column.text("phone", { size: 30 }),
      column.enum("role", STAFF_ROLES, { required: true }),
      column.ref("branchId", "branches"),
      column.boolean("active", { required: true, defaultValue: true }),
    ],
    indexes: [index("by_user", ["userId"], true)],
  }),
  table({
    name: "number_series",
    module: "core",
    policy: "record",
    columns: [
      column.ref("seriesDeviceId", "devices", { required: true }),
      column.enum("documentType", DOCUMENT_TYPES, { required: true }),
      column.text("prefix", { required: true, size: 16 }),
      column.integer("nextNumber", { required: true, defaultValue: 1 }),
    ],
    indexes: [index("by_device_type", ["seriesDeviceId", "documentType"], true)],
  }),
  table({
    name: "audit_log",
    module: "core",
    policy: "append",
    origin: "server",
    scope: recent(30, "createdAt"),
    columns: [
      column.text("tableName", { required: true, size: 60 }),
      column.text("rowId", { required: true, size: 36 }),
      column.enum("action", ["create", "update", "delete", "post", "reverse", "reject"], { required: true }),
      column.ref("staffId", "staff"),
      column.text("summary", { size: 500 }),
    ],
    indexes: [index("by_row", ["tableName", "rowId"])],
  }),
  table({
    name: "problem_reports",
    module: "core",
    policy: "append",
    scope: recent(30, "createdAt"),
    columns: [
      column.text("area", { required: true, size: 16 }),
      column.text("kind", { required: true, size: 32 }),
      column.text("message", { required: true, size: 1000 }),
      column.text("detail", { size: 2000 }),
      column.text("context", { size: 2000 }),
      column.text("page", { size: 200 }),
      column.text("userAgent", { size: 512 }),
      column.integer("occurrences", { required: true, defaultValue: 1 }),
      column.datetime("occurredAt", { required: true }),
    ],
    indexes: [index("by_area", ["area"])],
  }),
];
