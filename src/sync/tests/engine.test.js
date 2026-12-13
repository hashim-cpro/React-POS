import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { vi } from "vitest";
import { createMemoryStorage } from "../journal";
import { createFakeServer, httpError, STORE_ID } from "./fakeServer";
import { createLocks, recordIn, settle, startEngine, statusOf, tableOf } from "./harness";

const product = (overrides = {}) => ({ name: "Tea", retailPrice: 5, purchaseRate: 3, quantity: 10, ...overrides });

const sale = (productId, quantity, overrides = {}) => ({
  type: "sale",
  date: "2026-12-13T10:00:00.000Z",
  items: [{ id: productId, name: "Tea", quantity, price: 5 }],
  total: 5 * quantity,
  payments: [{ method: "cash", amount: 5 * quantity }],
  ...overrides,
});

let server;
let engines;

const open = (options = {}) => {
  const engine = startEngine({ server, ...options });
  engines.push(engine);
  return engine;
};

beforeEach(() => {
  vi.useFakeTimers();
  server = createFakeServer();
  engines = [];
});

afterEach(() => {
  engines.forEach((engine) => engine.stop());
  vi.useRealTimers();
});

describe("loading", () => {
  it("shows the server's records once loaded", async () => {
    server.seed("products", product(), "p1");
    const engine = open();
    await settle();
    expect(statusOf(engine).phase).toBe("ready");
    expect(recordIn(engine, "products", "p1")).toMatchObject({ name: "Tea", quantity: 10 });
  });

  it("never sends anything while the first load keeps failing", async () => {
    server.seed("products", product(), "p1");
    server.setOffline(true);
    const engine = open();
    await settle(60000);
    expect(statusOf(engine).phase).toBe("error");
    expect(server.writes).toEqual([]);
    server.setOffline(false);
    await settle(31000);
    expect(statusOf(engine).phase).toBe("ready");
    expect(server.row("products", "p1")).toMatchObject({ name: "Tea", quantity: 10 });
  });
});

describe("writes", () => {
  it("creates a row with the store id and only valid columns", async () => {
    const engine = open();
    await settle();
    const created = engine.create("products", product({ shelf: "A3" }));
    await settle();
    const row = server.row("products", created.id);
    expect(row).toMatchObject({ storeId: STORE_ID, name: "Tea", extra: JSON.stringify({ shelf: "A3" }) });
    expect(statusOf(engine).pending).toBe(0);
  });

  it("sends only the fields that changed", async () => {
    server.seed("products", product({ extra: JSON.stringify({ shelf: "A3", colour: "red" }) }), "p1");
    const engine = open();
    await settle();
    engine.update("products", "p1", { ...recordIn(engine, "products", "p1"), retailPrice: 6 });
    await settle();
    expect(server.writes.at(-1)).toEqual({ type: "update", table: "products", id: "p1", data: { retailPrice: 6 } });
  });

  it("keeps other devices' edits to different fields of the same record", async () => {
    server.seed("products", product({ extra: JSON.stringify({ shelf: "A3" }) }), "p1");
    const engine = open();
    await settle();
    server.setOffline(true);
    engine.update("products", "p1", { retailPrice: 7, colour: "blue" });
    server.setOffline(false);
    server.remoteUpdate("products", "p1", { name: "Green tea", extra: JSON.stringify({ shelf: "B1" }) });
    await settle(31000);
    expect(server.row("products", "p1")).toMatchObject({ name: "Green tea", retailPrice: 7 });
    expect(JSON.parse(server.row("products", "p1").extra)).toEqual({ shelf: "B1", colour: "blue" });
  });

  it("drops a create and delete that cancel out without contacting the server", async () => {
    server.setOffline(true);
    const engine = open();
    await settle();
    const created = engine.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z" });
    engine.remove("expenses", created.id);
    server.setOffline(false);
    await settle(31000);
    expect(server.writes).toEqual([]);
    expect(tableOf(engine, "expenses")).toEqual([]);
  });

  it("still deletes a record whose create may have reached the server", async () => {
    const engine = open();
    await settle();
    server.setOffline(true);
    const created = engine.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z" });
    await settle();
    engine.remove("expenses", created.id);
    server.setOffline(false);
    await settle(31000);
    expect(server.rows("expenses")).toEqual([]);
    expect(tableOf(engine, "expenses")).toEqual([]);
    expect(statusOf(engine).pending).toBe(0);
  });

  it("rejects invalid data at the call site instead of sending it", async () => {
    const engine = open();
    await settle();
    expect(engine.create("products", product({ retailPrice: Number.NaN }))).toBeNull();
    expect(engine.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z", colour: "red" })).toBeNull();
    await settle();
    expect(server.writes).toEqual([]);
    expect(statusOf(engine).issues.map((issue) => issue.kind)).toEqual(["invalid", "invalid"]);
    expect(statusOf(engine).issues[0].message).toMatch(/retailPrice must be a number/);
  });

  it("stops a burst of deletes unless it is a confirmed bulk delete", async () => {
    Array.from({ length: 30 }, (_, index) => server.seed("expenses", { amount: 1, category: "Rent", date: "2026-12-13T10:00:00.000Z" }, `e${index}`));
    const engine = open();
    await settle();
    Array.from({ length: 30 }, (_, index) => engine.remove("expenses", `e${index}`));
    await settle();
    expect(server.rows("expenses")).toHaveLength(5);
    expect(statusOf(engine).issues.some((issue) => issue.message.includes("burst of deletions"))).toBe(true);
    Array.from({ length: 5 }, (_, index) => engine.remove("expenses", `e${index + 25}`, { bulk: true }));
    await settle();
    expect(server.rows("expenses")).toHaveLength(0);
  });
});

describe("failures", () => {
  it("keeps every sale through a long outage and sends each exactly once", async () => {
    server.seed("products", product({ quantity: 100 }), "p1");
    const engine = open();
    await settle();
    server.setOffline(true);
    const sales = Array.from({ length: 12 }, () => engine.create("sales", sale("p1", 1)));
    await settle(60 * 60 * 1000);
    expect(statusOf(engine).pending).toBe(12);
    expect(statusOf(engine).issues).toEqual([]);
    expect(recordIn(engine, "products", "p1").quantity).toBe(88);
    server.setOffline(false);
    engine.nudge();
    await settle(60000);
    expect(server.rows("sales").map((row) => row.$id).sort()).toEqual(sales.map((entry) => entry.id).sort());
    expect(server.row("products", "p1").quantity).toBe(88);
    expect(recordIn(engine, "products", "p1").quantity).toBe(88);
    expect(statusOf(engine).pending).toBe(0);
  });

  it("retries server errors with backoff", async () => {
    const engine = open();
    await settle();
    server.fail((operation) => operation === "create", () => httpError(503), 3);
    engine.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z" });
    await settle();
    expect(statusOf(engine).pending).toBe(1);
    expect(statusOf(engine).nextRetryAt).not.toBeNull();
    await settle(60000);
    expect(server.rows("expenses")).toHaveLength(1);
    expect(statusOf(engine).pending).toBe(0);
  });

  it("quarantines a rejected change, reports it, and keeps sending the rest", async () => {
    const engine = open();
    await settle();
    server.fail((operation, detail) => operation === "create" && detail.table === "expenses", () => httpError(400, "row_invalid_structure"));
    const expense = engine.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z" });
    engine.update("expenses", expense.id, { amount: 5 });
    engine.create("products", product());
    await settle();
    expect(server.rows("products")).toHaveLength(1);
    expect(server.rows("expenses")).toHaveLength(0);
    const [issue] = statusOf(engine).issues;
    expect(issue).toMatchObject({ kind: "invalid", rowId: expense.id, canRetry: true });
    expect(recordIn(engine, "expenses", expense.id)).toMatchObject({ amount: 5 });
    engine.retry(issue.id);
    await settle();
    expect(server.row("expenses", expense.id)).toMatchObject({ amount: 5 });
    expect(statusOf(engine).issues).toEqual([]);
  });

  it("only discards a failed change when the user asks", async () => {
    const engine = open();
    await settle();
    server.fail((operation) => operation === "create", () => httpError(403, "user_unauthorized"));
    const expense = engine.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z" });
    await settle(10 * 60 * 1000);
    expect(recordIn(engine, "expenses", expense.id)).toBeTruthy();
    engine.discard(statusOf(engine).issues[0].id);
    await settle();
    expect(recordIn(engine, "expenses", expense.id)).toBeUndefined();
    expect(statusOf(engine).issues).toEqual([]);
  });

  it("pauses on an expired session and resumes when it is valid again", async () => {
    const engine = open();
    await settle();
    server.setSession(false);
    engine.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z" });
    await settle(5 * 60 * 1000);
    expect(statusOf(engine).paused).toBe("auth");
    expect(statusOf(engine).pending).toBe(1);
    server.setSession(true);
    await settle(16000);
    expect(statusOf(engine).paused).toBeNull();
    expect(server.rows("expenses")).toHaveLength(1);
  });

  it("treats a 401 with a valid session as missing permission", async () => {
    const engine = open();
    await settle();
    server.fail((operation) => operation === "create", () => httpError(401, "user_unauthorized"));
    engine.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z" });
    await settle();
    expect(statusOf(engine).paused).toBeNull();
    expect(statusOf(engine).issues[0].kind).toBe("forbidden");
  });

  it("treats a replayed create that already landed as saved", async () => {
    const storage = createMemoryStorage();
    const first = open({ storage });
    await settle();
    server.fail((operation) => operation === "create", () => {
      throw new TypeError("Failed to fetch");
    });
    first.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z", id: "exp1" });
    await settle();
    server.transport.create("expenses", "exp1", { storeId: STORE_ID, amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z" });
    await settle(31000);
    expect(server.rows("expenses")).toHaveLength(1);
    expect(statusOf(first).pending).toBe(0);
    expect(statusOf(first).issues).toEqual([]);
  });

  it("survives a reload with changes still queued", async () => {
    const storage = createMemoryStorage();
    const first = open({ storage });
    await settle();
    server.setOffline(true);
    first.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z" });
    first.stop();
    server.setOffline(false);
    const second = open({ storage });
    await settle();
    expect(server.rows("expenses")).toHaveLength(1);
    expect(statusOf(second).pending).toBe(0);
  });

  it("reports an unreadable saved change instead of crashing", async () => {
    const storage = createMemoryStorage();
    storage.setItem("orderup-sync:v1:user1:store1:broken", "{not json");
    const engine = open({ storage });
    await settle();
    expect(statusOf(engine).phase).toBe("ready");
    expect(statusOf(engine).issues[0].message).toMatch(/couldn't be read/);
  });
});

describe("realtime", () => {
  it("shows changes made on other devices", async () => {
    const engine = open();
    await settle();
    server.seed("products", product(), "p1");
    await settle();
    expect(recordIn(engine, "products", "p1")).toBeTruthy();
    await server.remoteDelete("products", "p1");
    await settle();
    expect(recordIn(engine, "products", "p1")).toBeUndefined();
  });

  it("catches up on changes missed while disconnected", async () => {
    const engine = open();
    await settle();
    server.disconnect();
    server.seed("products", product(), "p1");
    await settle();
    expect(recordIn(engine, "products", "p1")).toBeUndefined();
    server.reconnect();
    await settle();
    expect(recordIn(engine, "products", "p1")).toBeTruthy();
  });

  it("ignores a stale event that arrives after a newer one", async () => {
    server.seed("products", product(), "p1");
    const engine = open();
    await settle();
    const stale = server.row("products", "p1");
    server.remoteUpdate("products", "p1", { retailPrice: 9 });
    await settle();
    server.deliver("products", stale, false);
    await settle();
    expect(recordIn(engine, "products", "p1").retailPrice).toBe(9);
  });

  it("does not bring back a deleted record from a late event", async () => {
    server.seed("products", product(), "p1");
    const engine = open();
    await settle();
    const before = server.row("products", "p1");
    await server.remoteDelete("products", "p1");
    server.deliver("products", before, false);
    await settle();
    expect(recordIn(engine, "products", "p1")).toBeUndefined();
  });
});

describe("stock effects", () => {
  it("shows the sale's stock change at once and never double counts it", async () => {
    server.seed("products", product({ quantity: 10 }), "p1");
    server.setGatewayAuto(false);
    const engine = open();
    await settle();
    engine.create("sales", sale("p1", 3));
    expect(recordIn(engine, "products", "p1").quantity).toBe(7);
    await settle();
    expect(server.row("products", "p1").quantity).toBe(10);
    expect(recordIn(engine, "products", "p1").quantity).toBe(7);
    await server.processGateway();
    await settle();
    expect(server.row("products", "p1").quantity).toBe(7);
    expect(recordIn(engine, "products", "p1").quantity).toBe(7);
  });

  it("warns while the server is slow to confirm stock and clears the warning once it does", async () => {
    server.seed("products", product({ quantity: 10 }), "p1");
    server.setGatewayAuto(false);
    const engine = open();
    await settle();
    engine.create("sales", sale("p1", 2));
    await settle(31000);
    expect(statusOf(engine).issues[0]).toMatchObject({ table: "sales", kind: "transient" });
    await server.processGateway();
    await settle();
    expect(statusOf(engine).issues).toEqual([]);
    expect(recordIn(engine, "products", "p1").quantity).toBe(8);
  });

  it("restores stock when a sale is voided", async () => {
    server.seed("products", product({ quantity: 10 }), "p1");
    const engine = open();
    await settle();
    const created = engine.create("sales", sale("p1", 4));
    await settle();
    expect(server.row("products", "p1").quantity).toBe(6);
    engine.remove("sales", created.id);
    expect(recordIn(engine, "products", "p1").quantity).toBe(10);
    await settle(31000);
    expect(server.row("products", "p1").quantity).toBe(10);
    expect(recordIn(engine, "products", "p1").quantity).toBe(10);
  });

  it("reports a record the server refused and removed", async () => {
    server.rejectCreatesWhen((table) => table === "expenses");
    const engine = open();
    await settle();
    const expense = engine.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z" });
    await settle();
    expect(recordIn(engine, "expenses", expense.id)).toBeUndefined();
    expect(statusOf(engine).issues[0]).toMatchObject({ kind: "forbidden", rowId: expense.id });
  });

  it("predicts a payment until the server confirms it", async () => {
    server.seed("parties", { name: "Ali", balance: 50 }, "c1");
    server.seed("sales", { type: "sale", date: "2026-12-13T10:00:00.000Z", items: "[]", total: 50, due: 50, partyId: "c1", payments: "[]" }, "s1");
    const engine = open();
    await settle();
    engine.call("recordPayment", { saleId: "s1", amount: 20 }, { effects: { deltas: [{ table: "parties", rowId: "c1", column: "balance", delta: -20 }], patches: [{ table: "sales", rowId: "s1", changes: { due: 30 } }] } });
    expect(recordIn(engine, "parties", "c1").balance).toBe(30);
    expect(recordIn(engine, "sales", "s1").due).toBe(30);
    await settle();
    expect(server.row("parties", "c1").balance).toBe(30);
    expect(recordIn(engine, "parties", "c1").balance).toBe(30);
    expect(server.writes.filter((write) => write.type === "call")).toHaveLength(1);
  });
});

describe("settings documents", () => {
  it("merges settings changed on two devices instead of overwriting", async () => {
    server.setDoc("prefs", { theme: "dark", views: { a: 1 } });
    const engine = open({ docs: ["prefs"], tables: [] });
    await settle();
    server.setOffline(true);
    engine.changeDoc("prefs", [{ op: "set", path: ["views", "b"], value: 2 }]);
    server.setOffline(false);
    server.setDoc("prefs", { theme: "light", views: { a: 1 }, keymap: { preset: "kiosk" } });
    await settle(31000);
    expect(server.doc("prefs")).toEqual({ theme: "light", views: { a: 1, b: 2 }, keymap: { preset: "kiosk" } });
    expect(engine.getSnapshot().view.docs.prefs).toEqual(server.doc("prefs"));
  });

  it("never replaces saved settings with defaults when loading failed", async () => {
    server.setDoc("prefs", { theme: "dark", keymap: { preset: "kiosk" } });
    server.fail((operation) => operation === "loadDoc", () => httpError(500), 1);
    const engine = open({ docs: ["prefs"], tables: [] });
    await settle();
    engine.changeDoc("prefs", [{ op: "set", path: ["views", "b"], value: 2 }]);
    await settle(31000);
    expect(server.doc("prefs")).toEqual({ theme: "dark", keymap: { preset: "kiosk" }, views: { b: 2 } });
  });
});

describe("tabs", () => {
  it("sends from one tab only and never twice", async () => {
    const storage = createMemoryStorage();
    const locks = createLocks();
    const leader = open({ storage, locks });
    const follower = open({ storage, locks });
    await settle();
    expect(statusOf(leader).leader).toBe(true);
    expect(statusOf(follower).leader).toBe(false);
    const expense = follower.create("expenses", { amount: 4, category: "Rent", date: "2026-12-13T10:00:00.000Z" });
    storage.simulateExternalChange(`orderup-sync:v1:user1:store1:x`);
    await settle();
    expect(server.writes.filter((write) => write.type === "create")).toHaveLength(1);
    expect(server.row("expenses", expense.id)).toBeTruthy();
  });
});
