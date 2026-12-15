import { afterEach } from "vitest";
import { column, createEngine, index, table, type Engine, type Manifest, type Remote, type SqlStorage, type Table } from "../src/index.ts";
import { sqliteWasmMemory } from "../src/adapters/sqliteWasmMemory.ts";

export const NOW = "2026-12-15T10:00:00.000Z";

export const daysAgo = (days: number): string => new Date(Date.parse(NOW) - days * 86400000).toISOString().slice(0, 10);

const items = table({
  name: "items",
  module: "core",
  policy: "record",
  columns: [column.text("name", { required: true }), column.money("price", { required: true, defaultValue: 0 }), column.boolean("active", { required: true, defaultValue: true })],
  indexes: [index("by_name", ["name"])],
});

const sales = table({
  name: "sales",
  module: "core",
  policy: "document",
  scope: { kind: "recent", days: 30, column: "date" },
  columns: [
    column.text("number", { required: true }),
    column.date("date", { required: true }),
    column.enum("status", ["draft", "posted", "rejected"], { required: true, defaultValue: "draft" }),
    column.money("total", { required: true, defaultValue: 0 }),
  ],
});

const saleLines = table({
  name: "sale_lines",
  module: "core",
  policy: "document",
  parent: { table: "sales", column: "saleId" },
  columns: [column.ref("saleId", "sales", { required: true }), column.ref("itemId", "items", { required: true }), column.quantity("quantity", { required: true })],
  indexes: [index("by_sale", ["saleId"])],
});

const vouchers = table({
  name: "vouchers",
  module: "core",
  policy: "append",
  origin: "server",
  columns: [column.text("sourceId", { required: true }), column.text("narration")],
});

const voucherLines = table({
  name: "voucher_lines",
  module: "core",
  policy: "append",
  origin: "server",
  parent: { table: "vouchers", column: "voucherId" },
  columns: [column.ref("voucherId", "vouchers", { required: true }), column.money("debit", { required: true, defaultValue: 0 }), column.money("credit", { required: true, defaultValue: 0 })],
});

const events = table({
  name: "events",
  module: "core",
  policy: "append",
  columns: [column.text("message", { required: true })],
});

const dues = table({
  name: "dues",
  module: "core",
  policy: "record",
  scope: { kind: "open", column: "paidAt" },
  columns: [column.money("amount", { required: true }), column.datetime("paidAt")],
});

export const TABLES: readonly Table[] = [items, sales, saleLines, vouchers, voucherLines, events, dues];

export const manifest = (version = 1, extra: readonly Table[] = [], tables: readonly Table[] = TABLES): Manifest => ({
  version,
  modules: ["core"],
  tables: [...tables, ...extra],
});

const running: Engine[] = [];

afterEach(async () => {
  await Promise.all(running.splice(0).map((engine) => engine.stop()));
});

export interface DeviceOptions {
  remote: Remote;
  storage?: SqlStorage;
  id?: string;
  manifest?: Manifest;
}

export const device = async ({ remote, storage = sqliteWasmMemory(), id = "device", manifest: schema = manifest() }: DeviceOptions) => {
  const engine = createEngine({
    manifest: schema,
    storage,
    remote,
    device: { id, staffId: `${id}-staff` },
    now: () => NOW,
    pollIntervalMs: 0,
    retry: { baseMs: 5, maxMs: 20 },
  });
  running.push(engine);
  await engine.start();
  await engine.syncNow();
  return { engine, storage };
};
