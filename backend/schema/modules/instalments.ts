import { column, index, table } from "@orderup/sync";
import { documentHeader, documentIndexes } from "../shared.ts";

export default [
  table({
    name: "instalment_plans",
    module: "instalments",
    policy: "document",
    columns: [
      ...documentHeader(),
      column.ref("partyId", "parties", { required: true }),
      column.ref("saleId", "sales"),
      column.money("cashPrice", { required: true }),
      column.money("markupAmount", { required: true, defaultValue: 0 }),
      column.money("downPayment", { required: true, defaultValue: 0 }),
      column.money("totalAmount", { required: true }),
      column.integer("instalmentCount", { required: true }),
      column.enum("frequency", ["weekly", "fortnightly", "monthly"], { required: true, defaultValue: "monthly" }),
      column.date("firstDueDate", { required: true }),
      column.text("guarantorName", { size: 120 }),
      column.text("guarantorPhone", { size: 30 }),
      column.text("guarantorCnic", { size: 15, label: "Guarantor CNIC" }),
    ],
    indexes: [...documentIndexes(), index("by_party", ["partyId"])],
  }),
  table({
    name: "instalment_dues",
    module: "instalments",
    policy: "document",
    parent: { table: "instalment_plans", column: "planId" },
    columns: [
      column.ref("planId", "instalment_plans", { required: true }),
      column.integer("sequence", { required: true }),
      column.date("dueDate", { required: true }),
      column.money("amount", { required: true }),
    ],
    indexes: [index("by_plan", ["planId"]), index("by_due_date", ["dueDate"])],
  }),
];
