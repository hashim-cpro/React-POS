import { column, index, table } from "@orderup/sync";
import { active, named } from "../shared.ts";

export default [
  table({
    name: "parties",
    module: "parties",
    policy: "record",
    columns: [
      ...named(),
      column.boolean("isCustomer", { required: true, defaultValue: true }),
      column.boolean("isSupplier", { required: true, defaultValue: false }),
      column.text("phone", { size: 30 }),
      column.text("whatsapp", { size: 30 }),
      column.text("cnic", { size: 15, label: "CNIC" }),
      column.text("ntn", { size: 20, label: "NTN" }),
      column.text("address", { size: 500 }),
      column.text("area", { size: 80 }),
      column.text("city", { size: 80 }),
      column.money("creditLimit"),
      column.integer("termsDays"),
      column.ref("priceListId", "price_lists"),
      column.integer("discountBasisPoints", { label: "Default discount (basis points)" }),
      column.enum("priceTier", ["retail", "wholesale"], { required: true, defaultValue: "retail" }),
      column.boolean("wholesale", { required: true, defaultValue: false }),
      active(),
      column.text("note", { size: 1000 }),
    ],
    indexes: [index("by_name", ["name"]), index("by_phone", ["phone"]), index("by_area", ["area"])],
  }),
  table({
    name: "party_notes",
    module: "parties",
    policy: "record",
    columns: [
      column.ref("partyId", "parties", { required: true }),
      column.enum("kind", ["general", "visit", "call", "dispute"], { required: true, defaultValue: "general" }),
      column.text("note", { required: true, size: 1000 }),
    ],
    indexes: [index("by_party", ["partyId"])],
  }),
];
