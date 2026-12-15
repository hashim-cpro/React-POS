import { column, index, table } from "@orderup/sync";
import { documentHeader, documentIndexes, recent } from "../shared.ts";

export const MOVEMENT_REASONS = [
  "sale",
  "sale_return",
  "purchase",
  "purchase_return",
  "adjustment",
  "count",
  "transfer_in",
  "transfer_out",
  "opening",
] as const;

export const ADJUSTMENT_REASONS = ["opening", "received", "correction", "damaged", "expired", "customer_return", "supplier_return", "loss", "found", "other"] as const;

export default [
  table({
    name: "locations",
    module: "stock",
    policy: "record",
    columns: [
      column.text("name", { required: true, size: 80 }),
      column.ref("branchId", "branches"),
      column.enum("kind", ["shop", "warehouse", "van"], { required: true, defaultValue: "shop" }),
    ],
  }),
  table({
    name: "stock_movements",
    module: "stock",
    policy: "append",
    origin: "server",
    locked: true,
    columns: [
      column.ref("itemId", "items", { required: true }),
      column.ref("locationId", "locations", { required: true }),
      column.quantity("quantity", { required: true }),
      column.money("unitCost", { required: true }),
      column.enum("reason", MOVEMENT_REASONS, { required: true }),
      column.text("sourceTable", { required: true, size: 40 }),
      column.text("sourceId", { required: true, size: 36 }),
      column.text("lineId", { size: 36 }),
      column.date("date", { required: true }),
    ],
    indexes: [index("by_item_location", ["itemId", "locationId"]), index("by_source", ["sourceTable", "sourceId"]), index("by_date", ["date"])],
  }),
  table({
    name: "stock_adjustments",
    module: "stock",
    policy: "document",
    scope: recent(90),
    columns: [...documentHeader(), column.ref("locationId", "locations", { required: true }), column.enum("reason", ADJUSTMENT_REASONS, { required: true })],
    indexes: documentIndexes(),
  }),
  table({
    name: "stock_adjustment_lines",
    module: "stock",
    policy: "document",
    parent: { table: "stock_adjustments", column: "adjustmentId" },
    columns: [
      column.ref("adjustmentId", "stock_adjustments", { required: true }),
      column.ref("itemId", "items", { required: true }),
      column.quantity("quantity", { required: true }),
      column.money("unitCost", { required: true }),
    ],
    indexes: [index("by_adjustment", ["adjustmentId"])],
  }),
  table({
    name: "stock_counts",
    module: "stock",
    policy: "document",
    scope: recent(90),
    columns: [...documentHeader(), column.ref("locationId", "locations", { required: true })],
    indexes: documentIndexes(),
  }),
  table({
    name: "stock_count_lines",
    module: "stock",
    policy: "document",
    parent: { table: "stock_counts", column: "countId" },
    columns: [
      column.ref("countId", "stock_counts", { required: true }),
      column.ref("itemId", "items", { required: true }),
      column.quantity("expectedQuantity", { required: true }),
      column.quantity("countedQuantity", { required: true }),
      column.money("unitCost", { required: true }),
    ],
    indexes: [index("by_count", ["countId"])],
  }),
  table({
    name: "transfers",
    module: "stock",
    policy: "document",
    scope: recent(90),
    columns: [
      ...documentHeader(),
      column.ref("fromLocationId", "locations", { required: true }),
      column.ref("toLocationId", "locations", { required: true }),
    ],
    indexes: documentIndexes(),
  }),
  table({
    name: "transfer_lines",
    module: "stock",
    policy: "document",
    parent: { table: "transfers", column: "transferId" },
    columns: [
      column.ref("transferId", "transfers", { required: true }),
      column.ref("itemId", "items", { required: true }),
      column.quantity("quantity", { required: true }),
      column.money("unitCost", { required: true }),
    ],
    indexes: [index("by_transfer", ["transferId"])],
  }),
];
