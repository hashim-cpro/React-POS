import { column, index, table } from "@orderup/sync";

const discount = () => [column.enum("discountKind", ["amount", "percent"]), column.integer("discountValue", { label: "Discount (paisa or basis points)" })];

export default [
  table({
    name: "held_sales",
    module: "drafts",
    policy: "record",
    columns: [
      column.enum("kind", ["retail", "wholesale"], { required: true, defaultValue: "retail" }),
      column.ref("partyId", "parties"),
      column.enum("priceTier", ["retail", "wholesale"], { required: true, defaultValue: "wholesale" }),
      column.integer("termsDays"),
      ...discount(),
      column.money("creditAmount"),
      column.text("creditNumber", { size: 40 }),
      column.money("total", { required: true, defaultValue: 0 }),
    ],
  }),
  table({
    name: "held_sale_lines",
    module: "drafts",
    policy: "record",
    parent: { table: "held_sales", column: "heldSaleId" },
    columns: [
      column.ref("heldSaleId", "held_sales", { required: true }),
      column.ref("itemId", "items", { required: true }),
      column.quantity("quantity", { required: true }),
      column.integer("packSize", { required: true, defaultValue: 1 }),
      ...discount(),
      column.money("priceOverride"),
      column.integer("position", { required: true, defaultValue: 0 }),
    ],
    indexes: [index("by_held_sale", ["heldSaleId"])],
  }),
  table({
    name: "purchase_drafts",
    module: "drafts",
    policy: "record",
    columns: [
      column.text("supplierName", { size: 120 }),
      column.text("supplierBillNumber", { size: 60 }),
      column.date("date"),
      column.money("freightAmount"),
      column.enum("paymentTerm", ["paid", "credit", "part"], { required: true, defaultValue: "paid" }),
      column.money("paidAmount"),
    ],
  }),
  table({
    name: "purchase_draft_lines",
    module: "drafts",
    policy: "record",
    parent: { table: "purchase_drafts", column: "draftId" },
    columns: [
      column.ref("draftId", "purchase_drafts", { required: true }),
      column.text("lineKey", { required: true, size: 40 }),
      column.ref("itemId", "items"),
      column.text("name", { required: true, size: 255 }),
      column.quantity("quantity"),
      column.money("unitCost"),
      column.money("salePrice"),
      column.money("lastCost"),
      column.boolean("isNew", { required: true, defaultValue: false }),
      column.integer("position", { required: true, defaultValue: 0 }),
    ],
    indexes: [index("by_draft", ["draftId"])],
  }),
];
