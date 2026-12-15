import { describe, expect, it } from "vitest";
import { compose } from "@orderup/sync";
import exampleSpareParts from "../clients/example-spare-parts.ts";
import { defaultSchema } from "../schema/index.ts";
import { toAppwriteConfig } from "../src/appwriteConfig.ts";
import { dryRun, pushSchema, type PushOptions } from "../src/pushSchema.ts";
import { createFakeSchemaApi } from "./fakeSchemaApi.ts";

const config = toAppwriteConfig(compose(defaultSchema));
const totalColumns = config.tables.reduce((sum, table) => sum + table.columns.length, 0);
const totalIndexes = config.tables.reduce((sum, table) => sum + table.indexes.length, 0);

const options = (log: string[] = []): PushOptions => ({
  log: (message) => log.push(message),
  wait: true,
  pollMs: 0,
  timeoutMs: 5_000,
  sleep: async () => undefined,
});

describe("pushSchema", () => {
  it("creates the team, database, tables, columns and indexes on an empty server", async () => {
    const fake = createFakeSchemaApi(2);
    await pushSchema(fake.api, config, options());
    expect(fake.writes.filter((write) => write.startsWith("team "))).toEqual(["team business"]);
    expect(fake.writes.filter((write) => write.startsWith("database "))).toEqual(["database orderup"]);
    expect(fake.writes.filter((write) => write.startsWith("table "))).toHaveLength(config.tables.length);
    expect(fake.writes.filter((write) => write.startsWith("column "))).toHaveLength(totalColumns);
    expect(fake.writes.filter((write) => write.startsWith("index "))).toHaveLength(totalIndexes);
  });

  it("is idempotent", async () => {
    const fake = createFakeSchemaApi();
    await pushSchema(fake.api, config, options());
    fake.writes.length = 0;
    await pushSchema(fake.api, config, options());
    expect(fake.writes).toEqual([]);
  });

  it("adds only what a newer schema adds and keeps columns it does not know", async () => {
    const fake = createFakeSchemaApi();
    await pushSchema(fake.api, config, options());
    fake.table("orderup", "items").columns.push({ key: "legacyCode", type: "varchar", status: "available", required: false, size: 20 });
    fake.writes.length = 0;
    const log: string[] = [];
    await pushSchema(fake.api, toAppwriteConfig(compose(defaultSchema, exampleSpareParts)), options(log));
    expect(fake.writes).toEqual(
      expect.arrayContaining(["column sales.vehicleRegistration", "index sales.by_vehicle_registration", "table item_bins", "column item_bins.rack"]),
    );
    expect(fake.writes.some((write) => write.includes("instalment"))).toBe(false);
    expect(fake.table("orderup", "items").columns.map((column) => column.key)).toContain("legacyCode");
    expect(log).toContain("keep column items.legacyCode, it is not in the schema");
  });

  it("updates changed column settings and table permissions in place", async () => {
    const fake = createFakeSchemaApi();
    await pushSchema(fake.api, config, options());
    const name = fake.table("orderup", "parties").columns.find((column) => column.key === "name");
    if (name) name.size = 60;
    fake.table("orderup", "parties").settings.permissions = [];
    fake.writes.length = 0;
    await pushSchema(fake.api, config, options());
    expect(fake.writes).toEqual(["update table parties", "update column parties.name"]);
  });

  it("refuses to change a column type", async () => {
    const fake = createFakeSchemaApi();
    await pushSchema(fake.api, config, options());
    const shelf = fake.table("orderup", "items").columns.find((column) => column.key === "shelf");
    if (shelf) shelf.type = "integer";
    await expect(pushSchema(fake.api, config, options())).rejects.toThrow("items.shelf is integer on the server, the schema says varchar");
  });

  it("fails when a column gets stuck", async () => {
    const fake = createFakeSchemaApi(1000);
    const failing = { ...fake.api, listColumns: async () => [{ key: "createdAt", type: "datetime", status: "failed", required: true }] };
    await expect(pushSchema(failing, config, options())).rejects.toThrow("createdAt is failed");
  });

  it("times out when columns never become available", async () => {
    const fake = createFakeSchemaApi(Number.POSITIVE_INFINITY);
    await expect(pushSchema(fake.api, config, { ...options(), timeoutMs: -1 })).rejects.toThrow("timed out");
  });

  it("writes nothing in a dry run but reports every step", async () => {
    const fake = createFakeSchemaApi();
    const log: string[] = [];
    await pushSchema(dryRun(fake.api), config, { ...options(log), wait: false });
    expect(fake.writes).toEqual([]);
    expect(log.filter((line) => line.startsWith("create column"))).toHaveLength(totalColumns);
  });
});
