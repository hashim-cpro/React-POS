import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { decodeRow } from "../codec";
import { COLUMNS, RECORD_TABLES } from "../schema";
import { createFakeServer, httpError } from "./fakeServer";
import { settle, startEngine, statusOf, tableOf } from "./harness";
import { createRandom } from "./random";

const TABLES = ["products", "expenses", "sales", "stock_moves"];
const DATE = "2026-12-13T10:00:00.000Z";
const SEEDS = Array.from({ length: 20 }, (_, index) => index + 1);
const STEPS = 60;

const comparable = (record) => Object.fromEntries(Object.entries(record).filter(([key]) => !["createdAt", "updatedAt"].includes(key)));

const byId = (records) => Object.fromEntries(records.map((record) => [record.id, comparable(record)]));

const columnsOf = (table, changes) => {
  const { leftover } = RECORD_TABLES[table];
  return Object.keys(changes).map((key) => (COLUMNS[table][key] && key !== leftover ? key : leftover));
};

const runScenario = async (seed) => {
  const random = createRandom(seed);
  const server = createFakeServer();
  const productIds = ["p1", "p2", "p3"];
  productIds.forEach((id) => server.seed("products", { name: id, retailPrice: 5, purchaseRate: 3, quantity: 50 }, id));
  const engine = startEngine({ server });
  running = engine;
  await settle();
  const deleted = new Set();
  const created = new Set(productIds);
  const allowedUpdates = new Map();
  const allow = (table, id, changes) => {
    const key = `${table}/${id}`;
    allowedUpdates.set(key, new Set([...(allowedUpdates.get(key) ?? []), ...columnsOf(table, changes)]));
  };
  const live = (table) => tableOf(engine, table).filter((record) => !deleted.has(record.id));

  const actions = [
    () => {
      const record = engine.create("expenses", { amount: 1 + random.int(90), category: random.pick(["Rent", "Fuel"]), date: DATE });
      if (record) created.add(record.id);
    },
    () => {
      const target = random.pick(live("expenses"));
      if (!target) return;
      const changes = random.chance(0.5) ? { amount: 1 + random.int(90) } : { description: random.pick(["a", "b", null]) };
      allow("expenses", target.id, changes);
      engine.update("expenses", target.id, changes);
    },
    () => {
      const target = random.pick(live("expenses"));
      if (!target) return;
      deleted.add(target.id);
      engine.remove("expenses", target.id);
    },
    () => {
      const id = random.pick(productIds);
      const changes = random.chance(0.5) ? { retailPrice: 5 + random.int(5) } : { shelf: random.pick(["A1", "B2", undefined]) };
      allow("products", id, changes);
      engine.update("products", id, changes);
    },
    () => {
      const id = random.pick(productIds);
      const quantity = 1 + random.int(3);
      const record = engine.create("sales", { type: "sale", date: DATE, items: [{ id, quantity }], total: 5 * quantity, payments: [] });
      if (record) created.add(record.id);
    },
    () => {
      const record = engine.create("stock_moves", { productId: random.pick(productIds), delta: random.int(11) - 5 || 1, reason: "Received", date: DATE });
      if (record) created.add(record.id);
    },
    () => server.setOffline(random.chance(0.5)),
    () => server.fail(() => true, () => httpError(random.pick([500, 503, 429])), 1 + random.int(3)),
    () => (random.chance(0.5) ? server.disconnect() : server.reconnect()),
    () => server.setGatewayAuto(random.chance(0.5)),
    () => server.remoteUpdate("products", random.pick(productIds), { name: `${random.pick(productIds)}-${random.int(9)}` }),
    () => {
      const id = `remote${seed}x${random.int(1000)}`;
      server.seed("expenses", { amount: 3, category: "Rent", date: DATE }, id);
      created.add(id);
    },
  ];

  for (let step = 0; step < STEPS; step += 1) {
    random.pick(actions)();
    await settle(random.int(4000));
  }

  server.setOffline(false);
  server.reconnect();
  server.setGatewayAuto(true);
  await server.processGateway();
  engine.nudge();
  await settle(120000);
  await server.processGateway();
  await settle(60000);

  return { server, engine, deleted, created, allowedUpdates };
};

let running = null;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  running?.stop();
  running = null;
  vi.useRealTimers();
});

describe("convergence under faults", () => {
  it.each(SEEDS)("ends with the server and every device in agreement (seed %i)", async (seed) => {
    const { server, engine, deleted, created, allowedUpdates } = await runScenario(seed);
    const status = statusOf(engine);
    expect(status.pending).toBe(0);
    expect(status.issues).toEqual([]);
    TABLES.forEach((table) => {
      const serverRecords = server.rows(table).map((row) => decodeRow(table, row));
      expect(byId(tableOf(engine, table)), table).toEqual(byId(serverRecords));
    });
    [...created].filter((id) => !deleted.has(id)).forEach((id) => {
      expect(TABLES.some((table) => server.row(table, id)), `lost ${id}`).toBe(true);
    });
    server.writes
      .filter((write) => write.type === "update")
      .forEach((write) => {
        const allowed = allowedUpdates.get(`${write.table}/${write.id}`) ?? new Set();
        Object.keys(write.data).forEach((key) => expect(allowed.has(key), `${write.table}.${key} written without being changed`).toBe(true));
      });
  });
});
