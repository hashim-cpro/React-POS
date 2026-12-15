import { describe, expect, it } from "vitest";
import { createFakeRemote } from "../src/adapters/fakeRemote.ts";
import { sqliteWasmMemory } from "../src/adapters/sqliteWasmMemory.ts";
import { column, compose, createId, table } from "../src/index.ts";
import { defaultSchema } from "../../../backend/schema/index.ts";
import { TABLES, device, manifest } from "./fixtures.ts";

const columnsOf = async (storage: ReturnType<typeof sqliteWasmMemory>, name: string) =>
  (await storage.exec<{ name: string; type: string }>(`PRAGMA table_info("${name}")`)).map((info) => `${info.name}:${info.type}`);

describe("local storage", () => {
  it("creates real tables and columns from the manifest", async () => {
    const { storage } = await device({ remote: createFakeRemote() });
    expect(await columnsOf(storage, "items")).toEqual([
      "id:TEXT",
      "createdAt:TEXT",
      "updatedAt:TEXT",
      "createdBy:TEXT",
      "deviceId:TEXT",
      "deletedAt:TEXT",
      "name:TEXT",
      "price:INTEGER",
      "active:INTEGER",
    ]);
    const indexes = await storage.exec<{ name: string }>(`PRAGMA index_list("items")`);
    expect(indexes.map((info) => info.name)).toContain("items__by_name");
  });

  it("adds new tables and columns when the manifest version rises", async () => {
    const remote = createFakeRemote();
    const first = await device({ remote });
    const item = await first.engine.insert("items", { name: "Tea" });
    await first.engine.syncNow();
    await first.engine.stop();

    const items = TABLES.find((candidate) => candidate.name === "items");
    if (!items) throw new Error("items fixture missing");
    const widened = { ...items, columns: [...items.columns, column.text("barcode", { size: 40 }), column.integer("reorderLevel", { defaultValue: 5 })] };
    const brands = table({ name: "brands", module: "core", policy: "record", columns: [column.text("name", { required: true })] });
    const next = manifest(2, [brands], TABLES.map((candidate) => (candidate.name === "items" ? widened : candidate)));

    const second = await device({ remote, storage: first.storage, manifest: next });
    expect(await columnsOf(first.storage, "items")).toEqual(expect.arrayContaining(["barcode:TEXT", "reorderLevel:INTEGER"]));
    expect(await second.engine.get("items", String(item.id))).toMatchObject({ name: "Tea", barcode: null, reorderLevel: 5 });
    await second.engine.insert("brands", { name: "Tapal" });
    expect(await second.engine.rows("brands")).toHaveLength(1);
    expect(await second.engine.query<{ value: string }>(`SELECT "value" FROM "_meta" WHERE "key" = 'manifestVersion'`)).toEqual([{ value: "2" }]);
  });

  it("migrates the full default schema", async () => {
    const schema = compose(defaultSchema);
    const { storage } = await device({ remote: createFakeRemote(), manifest: schema });
    const tables = await storage.exec<{ name: string }>(`SELECT "name" FROM sqlite_master WHERE type = 'table' AND "name" NOT LIKE '\\_%' ESCAPE '\\' AND "name" NOT LIKE 'sqlite%'`);
    expect(tables.map((row) => row.name).sort()).toEqual(schema.tables.map((entry) => entry.name).sort());
  });

  it("creates sortable 20 character ids", () => {
    const first = createId();
    expect(first).toMatch(/^[A-Za-z0-9]{20}$/);
    expect(new Set(Array.from({ length: 1000 }, createId)).size).toBe(1000);
  });

  it("rolls back a failed transaction", async () => {
    const storage = sqliteWasmMemory();
    await storage.exec(`CREATE TABLE "t" ("x" INTEGER)`);
    await expect(
      storage.transaction(async (tx) => {
        await tx.exec(`INSERT INTO "t" VALUES (1)`);
        throw new Error("stop");
      }),
    ).rejects.toThrow("stop");
    expect(await storage.exec(`SELECT * FROM "t"`)).toEqual([]);
  });
});
