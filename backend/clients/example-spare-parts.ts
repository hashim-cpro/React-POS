import { column, index, table, type Variant } from "@orderup/sync";
import { defaultSchema } from "../schema/index.ts";

const variant: Variant = {
  name: "example-spare-parts",
  version: 1,
  modules: [...defaultSchema.modules.filter((name) => name !== "instalments"), "warehouse"],
  addColumns: {
    sales: [
      column.text("vehicleRegistration", { size: 20 }),
      column.text("vehicleMake", { size: 60 }),
      column.text("vehicleModel", { size: 60 }),
      column.integer("odometerKm", { label: "Odometer (km)" }),
    ],
    items: [column.text("countryOfOrigin", { size: 40 }), column.boolean("genuine", { required: true, defaultValue: false })],
  },
  addIndexes: {
    sales: [index("by_vehicle_registration", ["vehicleRegistration"])],
  },
  addTables: [
    table({
      name: "item_bins",
      module: "warehouse",
      policy: "record",
      columns: [
        column.ref("itemId", "items", { required: true }),
        column.ref("locationId", "locations", { required: true }),
        column.text("rack", { required: true, size: 20 }),
        column.text("shelf", { size: 20 }),
        column.text("bin", { size: 20 }),
        column.boolean("isPrimary", { required: true, defaultValue: true }),
      ],
      indexes: [index("by_item_location", ["itemId", "locationId"]), index("by_rack", ["locationId", "rack"])],
    }),
  ],
};

export default variant;
