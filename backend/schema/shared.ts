import { column, index, type Column, type Index, type SyncScope } from "@orderup/sync";

export const DOCUMENT_STATUSES = ["draft", "held", "posted", "reversed", "rejected"] as const;

export const recent = (days: number, name = "date"): SyncScope => ({ kind: "recent", days, column: name });

export const documentHeader = (): Column[] => [
  column.text("number", { required: true, size: 40 }),
  column.date("date", { required: true }),
  column.enum("status", DOCUMENT_STATUSES, { required: true, defaultValue: "draft" }),
  column.ref("branchId", "branches"),
  column.ref("voucherId", "vouchers", { filterable: false }),
  column.ref("reversalVoucherId", "vouchers", { filterable: false }),
  column.text("note", { size: 1000 }),
];

export const documentIndexes = (): Index[] => [index("by_number", ["number"]), index("by_date", ["date"]), index("by_status", ["status"])];

export const tradeTotals = (): Column[] => [
  column.money("subtotal", { required: true, defaultValue: 0 }),
  column.money("discountAmount", { required: true, defaultValue: 0 }),
  column.money("taxAmount", { required: true, defaultValue: 0 }),
  column.money("total", { required: true, defaultValue: 0 }),
];

export const itemLine = (priceColumn: "unitPrice" | "unitCost"): Column[] => [
  column.ref("itemId", "items", { required: true }),
  column.text("description", { size: 255 }),
  column.ref("unitId", "units"),
  column.integer("unitFactor", { required: true, defaultValue: 1 }),
  column.quantity("quantity", { required: true }),
  column.quantity("baseQuantity", { required: true }),
  column.money(priceColumn, { required: true }),
  column.money("discountAmount", { required: true, defaultValue: 0 }),
  column.ref("taxRateId", "tax_rates"),
  column.money("taxAmount", { required: true, defaultValue: 0 }),
  column.money("lineTotal", { required: true }),
  column.integer("position", { required: true, defaultValue: 0 }),
];

export const tender = (parent: string, parentTable: string): Column[] => [
  column.ref(parent, parentTable, { required: true }),
  column.ref("methodId", "payment_methods", { required: true }),
  column.money("amount", { required: true }),
  column.ref("chequeId", "cheques"),
  column.text("reference", { size: 80 }),
];

export const named = (): Column[] => [column.text("name", { required: true, size: 120 }), column.text("nameUrdu", { size: 120 })];

export const active = (): Column => column.boolean("active", { required: true, defaultValue: true });
