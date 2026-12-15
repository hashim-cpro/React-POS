import { describe, expect, it, vi } from "vitest";
import { createFakeRemote, type FakeRemote } from "../src/adapters/fakeRemote.ts";
import { NOW, daysAgo, device } from "./fixtures.ts";

const system = { createdAt: NOW, updatedAt: NOW, createdBy: null, deviceId: "server", deletedAt: null };

const seedSale = (remote: FakeRemote, id: string, date: string) => {
  remote.write("sales", { ...system, id, number: id, date, status: "posted", total: 100 });
  remote.write("sale_lines", { ...system, id: `${id}-1`, saleId: id, itemId: "ITEM", quantity: 1 });
  remote.write("sale_lines", { ...system, id: `${id}-2`, saleId: id, itemId: "ITEM", quantity: 2 });
};

describe("scopes", () => {
  it("keeps only recent documents and pulls their lines with them", async () => {
    const remote = createFakeRemote();
    seedSale(remote, "OLD", daysAgo(200));
    seedSale(remote, "NEW", daysAgo(3));
    const { engine } = await device({ remote });
    expect((await engine.rows("sales")).map((row) => row.id)).toEqual(["NEW"]);
    expect((await engine.rows("sale_lines", { orderBy: [["id", "asc"]] })).map((row) => row.id)).toEqual(["NEW-1", "NEW-2"]);
  });

  it("prunes rows that leave their scope", async () => {
    const remote = createFakeRemote();
    seedSale(remote, "SALE", daysAgo(3));
    remote.write("dues", { ...system, id: "DUE", amount: 500, paidAt: null });
    const { engine } = await device({ remote });
    expect(await engine.rows("dues")).toHaveLength(1);
    remote.write("dues", { ...system, id: "DUE", amount: 500, paidAt: NOW });
    remote.write("sales", { ...system, id: "SALE", number: "SALE", date: daysAgo(90), status: "posted", total: 100 });
    await engine.syncNow();
    expect(await engine.rows("dues")).toEqual([]);
    expect(await engine.rows("sales")).toEqual([]);
    expect(await engine.rows("sale_lines")).toEqual([]);
  });

  it("pulls when the server signals a change", async () => {
    const remote = createFakeRemote();
    const { engine } = await device({ remote });
    remote.write("items", { ...system, id: "ITEM", name: "Tea", price: 100, active: true });
    await vi.waitFor(() => expect(engine.get("items", "ITEM")).resolves.toMatchObject({ name: "Tea", active: true }));
    seedSale(remote, "SALE", daysAgo(1));
    await vi.waitFor(() => expect(engine.rows("sale_lines")).resolves.toHaveLength(2));
  });
});
