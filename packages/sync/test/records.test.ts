import { describe, expect, it, vi } from "vitest";
import { createFakeRemote } from "../src/adapters/fakeRemote.ts";
import { device } from "./fixtures.ts";

describe("record and append tables", () => {
  it("merges rows two devices created offline", async () => {
    const remote = createFakeRemote();
    const a = await device({ remote, id: "a" });
    const b = await device({ remote, id: "b" });
    remote.setOffline(true);
    await a.engine.insert("items", { name: "Tea" });
    await b.engine.insert("items", { name: "Sugar" });
    await a.engine.syncNow();
    expect(a.engine.status()).toMatchObject({ online: false, pending: 1 });
    remote.setOffline(false);
    await a.engine.syncNow();
    await b.engine.syncNow();
    await a.engine.syncNow();
    const names = async (engine: typeof a.engine) => (await engine.rows("items", { orderBy: [["name", "asc"]] })).map((row) => row.name);
    expect(await names(a.engine)).toEqual(["Sugar", "Tea"]);
    expect(await names(b.engine)).toEqual(["Sugar", "Tea"]);
    expect(a.engine.status()).toMatchObject({ online: true, pending: 0, lastError: null });
  });

  it("fills system columns, defaults and booleans", async () => {
    const remote = createFakeRemote();
    const { engine } = await device({ remote, id: "till" });
    const row = await engine.insert("items", { name: "Rice" });
    expect(row.id).toMatch(/^[A-Za-z0-9]{20}$/);
    expect(await engine.get("items", String(row.id))).toMatchObject({ name: "Rice", price: 0, active: true, deviceId: "till", createdBy: "till-staff", deletedAt: null });
    await engine.update("items", String(row.id), { active: false });
    expect((await engine.get("items", String(row.id)))?.active).toBe(false);
    expect(await engine.rows("items", { where: { active: false } })).toHaveLength(1);
  });

  it("keeps the last write to reach the server", async () => {
    const remote = createFakeRemote();
    const a = await device({ remote, id: "a" });
    const b = await device({ remote, id: "b" });
    const item = await a.engine.insert("items", { name: "Tea" });
    await a.engine.syncNow();
    await b.engine.syncNow();
    remote.setOffline(true);
    await a.engine.update("items", String(item.id), { name: "Tea from A", price: 100 });
    await b.engine.update("items", String(item.id), { name: "Tea from B" });
    remote.setOffline(false);
    await a.engine.syncNow();
    await b.engine.syncNow();
    await a.engine.syncNow();
    expect(await a.engine.get("items", String(item.id))).toMatchObject({ name: "Tea from B", price: 0 });
    expect(await b.engine.get("items", String(item.id))).toMatchObject({ name: "Tea from B", price: 0 });
  });

  it("propagates soft deletes and restores", async () => {
    const remote = createFakeRemote();
    const a = await device({ remote, id: "a" });
    const b = await device({ remote, id: "b" });
    const item = await a.engine.insert("items", { name: "Tea" });
    await a.engine.syncNow();
    await b.engine.syncNow();
    await a.engine.remove("items", String(item.id));
    await a.engine.syncNow();
    await b.engine.syncNow();
    expect(await b.engine.rows("items")).toEqual([]);
    expect(await b.engine.rows("items", { includeDeleted: true })).toHaveLength(1);
    expect((await b.engine.get("items", String(item.id)))?.deletedAt).not.toBeNull();
    await b.engine.restore("items", String(item.id));
    await b.engine.syncNow();
    await a.engine.syncNow();
    expect(await a.engine.rows("items")).toHaveLength(1);
  });

  it("retries failed pushes with backoff", async () => {
    const remote = createFakeRemote();
    const { engine } = await device({ remote });
    remote.failNext(2);
    const row = await engine.insert("items", { name: "Tea" });
    await vi.waitFor(() => expect(remote.get("items", String(row.id))).toBeDefined());
    await vi.waitFor(() => expect(engine.status()).toMatchObject({ pending: 0, online: true, lastError: null }));
    expect(remote.calls().upsert).toBe(3);
  });

  it("treats an append row that already exists as created", async () => {
    const remote = createFakeRemote();
    const { engine } = await device({ remote });
    remote.write("events", { id: "event00000000000001", message: "first", createdAt: "x", updatedAt: "x", createdBy: null, deviceId: null });
    await engine.insert("events", { id: "event00000000000001", message: "first" });
    await engine.syncNow();
    expect(engine.status().pending).toBe(0);
    expect(await engine.rejections()).toEqual([]);
    expect(remote.rows("events")).toHaveLength(1);
  });

  it("refuses writes the policy does not allow", async () => {
    const { engine } = await device({ remote: createFakeRemote() });
    await expect(engine.insert("vouchers", { sourceId: "x" })).rejects.toThrow(/server/);
    await expect(engine.insert("sales", { number: "1", date: "2026-12-15" })).rejects.toThrow(/document/);
    const event = await engine.insert("events", { message: "hi" });
    await expect(engine.update("events", String(event.id), { message: "changed" })).rejects.toThrow(/append/);
    await expect(engine.insert("items", { title: "x" })).rejects.toThrow(/no column title/);
    await expect(engine.insert("items", {})).rejects.toThrow(/needs name/);
  });

  it("keeps the outbox across an engine restart", async () => {
    const remote = createFakeRemote();
    const first = await device({ remote, id: "till" });
    remote.setOffline(true);
    const row = await first.engine.insert("items", { name: "Tea" });
    await first.engine.stop();
    remote.setOffline(false);
    const second = await device({ remote, id: "till", storage: first.storage });
    expect(second.engine.status().pending).toBe(0);
    expect(remote.get("items", String(row.id))).toMatchObject({ name: "Tea" });
  });

  it("notifies table subscribers on local writes and pulls", async () => {
    const remote = createFakeRemote();
    const a = await device({ remote, id: "a" });
    const b = await device({ remote, id: "b" });
    const items = vi.fn();
    const events = vi.fn();
    b.engine.subscribe(["items"], items);
    b.engine.subscribe(["events"], events);
    await b.engine.insert("items", { name: "Local" });
    expect(items).toHaveBeenCalledTimes(1);
    await a.engine.insert("items", { name: "Remote" });
    await a.engine.syncNow();
    items.mockClear();
    await b.engine.syncNow();
    expect(items).toHaveBeenCalled();
    expect(events).not.toHaveBeenCalled();
  });
});
