import { describe, expect, it } from "vitest";
import { compose } from "@orderup/sync";
import exampleSpareParts from "../clients/example-spare-parts.ts";
import { defaultSchema } from "../schema/index.ts";
import { seedRows } from "../seed/index.ts";
import { seedRow } from "../seed/rows.ts";
import { seedDatabase } from "../src/seedDatabase.ts";
import { seedProblems } from "../src/seedProblems.ts";

const manifest = compose(defaultSchema);
const rows = seedRows(true);
const seededTables = new Set(rows.map((row) => row.table));

describe("seed data", () => {
  it("matches the default manifest and the example client", () => {
    expect(seedProblems(manifest, rows)).toEqual([]);
    expect(seedProblems(compose(defaultSchema, exampleSpareParts), rows)).toEqual([]);
  });

  it("covers the foundation every business needs", () => {
    ["business_settings", "branches", "devices", "locations", "units", "tax_rates", "accounts", "payment_methods"].forEach((table) =>
      expect(seedRows(false).some((row) => row.table === table)).toBe(true),
    );
  });

  it("includes development parties, spare parts, OEM codes and fitments", () => {
    ["parties", "items", "item_codes", "item_fitments", "item_suppliers"].forEach((table) => expect(seededTables.has(table)).toBe(true));
    expect(rows.some((row) => row.table === "item_codes" && row.values.kind === "oem")).toBe(true);
    expect(rows.filter((row) => row.table === "parties" && row.values.isSupplier === true).length).toBeGreaterThan(0);
    expect(rows.filter((row) => row.table === "parties" && row.values.isCustomer === true).length).toBeGreaterThan(0);
  });

  it("links every payment method to a seeded account", () => {
    const accounts = new Set(rows.filter((row) => row.table === "accounts").map((row) => row.id));
    rows.filter((row) => row.table === "payment_methods").forEach((row) => expect(accounts.has(String(row.values.accountId))).toBe(true));
  });

  it("detects rows that do not fit the manifest", () => {
    expect(
      seedProblems(manifest, [
        seedRow("units", "unit-box", { name: "Box", colour: "red" }),
        seedRow("unicorns", "unicorn-1", {}),
        seedRow("tax_rates", "tax-x", { name: "X", basisPoints: 1.5, kind: "vat" }),
        seedRow("devices", "device-x", { name: "X", numberPrefix: "T9", branchId: "branch-missing" }),
        seedRow("branches", "branch-main", { name: "Main" }),
      ]),
    ).toEqual([
      "units/unit-box: unknown column colour",
      "units/unit-box: missing required column symbol",
      "unicorns: no such table in the manifest",
      "tax_rates/tax-x: basisPoints must be an integer",
      "tax_rates/tax-x: kind must be one of sales, withholding",
      "devices/device-x: branchId points to branches/branch-missing, which is not seeded",
    ]);
  });

  it("upserts rows with fixed ids, table by table", async () => {
    const calls: { tableId: string; ids: string[] }[] = [];
    await seedDatabase(
      { upsertRows: async (_databaseId, tableId, batch) => void calls.push({ tableId, ids: batch.map((row) => row.$id) }) },
      "orderup",
      rows,
      () => undefined,
    );
    expect(calls.flatMap((call) => call.ids).sort()).toEqual(rows.map((row) => row.id).sort());
    expect(new Set(calls.map((call) => call.tableId))).toEqual(seededTables);
  });
});
