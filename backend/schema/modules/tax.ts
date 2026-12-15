import { column, table } from "@orderup/sync";
import { active } from "../shared.ts";

export default [
  table({
    name: "tax_rates",
    module: "tax",
    policy: "record",
    columns: [
      column.text("name", { required: true, size: 60 }),
      column.integer("basisPoints", { required: true, label: "Rate (basis points)" }),
      column.enum("kind", ["sales", "withholding"], { required: true, defaultValue: "sales" }),
      column.boolean("inclusive", { required: true, defaultValue: false }),
      active(),
    ],
  }),
];
