import { describe, expect, it } from "vitest";
import { column, compose, table, type Variant } from "@orderup/sync";
import exampleSpareParts from "../clients/example-spare-parts.ts";
import { defaultSchema } from "../schema/index.ts";
import { toAppwriteConfig } from "../src/appwriteConfig.ts";
import { clientNames, loadVariant } from "../src/variants.ts";

const manifest = compose(defaultSchema, exampleSpareParts);
const config = toAppwriteConfig(manifest);
const tableNames = manifest.tables.map((entry) => entry.name);

describe("client variants", () => {
  it("are discovered and loaded by name", async () => {
    expect(clientNames()).toContain("example-spare-parts");
    expect(await loadVariant("example-spare-parts")).toBe(exampleSpareParts);
    await expect(loadVariant("../schema/index")).rejects.toThrow("kebab-case");
    await expect(loadVariant("missing-client")).rejects.toThrow("No client variant");
  });

  it("compose into a manifest with its own version", () => {
    expect(manifest.version).toBe(defaultSchema.version * 1000 + exampleSpareParts.version);
    expect(manifest.modules).toContain("warehouse");
    expect(manifest.modules).not.toContain("instalments");
  });

  it("drop the tables of disabled modules", () => {
    expect(tableNames).not.toContain("instalment_plans");
    expect(tableNames).not.toContain("instalment_dues");
    expect(config.tables.map((entry) => entry.$id)).not.toContain("instalment_plans");
  });

  it("produce real columns, indexes and tables in Appwrite", () => {
    const sales = config.tables.find((entry) => entry.$id === "sales");
    expect(sales?.columns).toContainEqual({ key: "vehicleRegistration", type: "varchar", required: false, array: false, size: 20, default: null });
    expect(sales?.indexes.map((index) => index.key)).toContain("by_vehicle_registration");
    const bins = config.tables.find((entry) => entry.$id === "item_bins");
    expect(bins?.columns.map((entry) => entry.key)).toEqual(expect.arrayContaining(["itemId", "locationId", "rack", "shelf", "bin", "isPrimary"]));
  });

  it("only add optional columns or columns with a default", () => {
    const base = compose(defaultSchema);
    manifest.tables.forEach((entry) => {
      const before = base.tables.find((candidate) => candidate.name === entry.name);
      if (!before) return;
      entry.columns
        .filter((candidate) => !before.columns.some((original) => original.name === candidate.name))
        .forEach((added) => expect(!added.required || added.defaultValue !== undefined).toBe(true));
    });
  });

  it("cannot add a required column without a default", () => {
    const variant: Variant = { name: "strict", version: 1, addColumns: { parties: [column.text("fatherName", { required: true })] } };
    expect(() => compose(defaultSchema, variant)).toThrow("must be optional or have a default");
  });

  it("cannot extend unknown tables or enable unknown modules", () => {
    expect(() => compose(defaultSchema, { name: "typo", version: 1, addColumns: { partys: [column.text("x")] } })).toThrow("unknown tables");
    expect(() => compose(defaultSchema, { name: "typo", version: 1, modules: ["core", "farming"] })).toThrow("unknown modules");
  });

  it("cannot add a catch-all blob column", () => {
    const blob = table({ name: "loose", module: "core", policy: "record", columns: [column.text("data", { size: 2000 })] });
    expect(() => compose(defaultSchema, { name: "blob", version: 1, addTables: [blob] })).toThrow("catch-all");
  });
});
