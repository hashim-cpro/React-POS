import { describe, expect, it, vi } from "vitest";
import { createFakeRemote, type FakeServer } from "../src/adapters/fakeRemote.ts";
import { REJECTIONS_TABLE, type DocumentPost, type Engine } from "../src/index.ts";
import { NOW, device } from "./fixtures.ts";

const system = { createdAt: NOW, updatedAt: NOW, createdBy: null, deviceId: "server" };

const postVouchers = (post: DocumentPost, server: FakeServer) => {
  const saleId = String(post.header.id);
  server.write("vouchers", { ...system, id: `v${saleId}`, sourceId: saleId, narration: "posted by server" });
  server.write("voucher_lines", { ...system, id: `l1${saleId}`, voucherId: `v${saleId}`, debit: Number(post.header.total), credit: 0 });
  server.write("voucher_lines", { ...system, id: `l2${saleId}`, voucherId: `v${saleId}`, debit: 0, credit: Number(post.header.total) });
};

const sell = async (engine: Engine) => {
  const item = await engine.insert("items", { name: "Tea", price: 500 });
  return engine.postDocument({
    table: "sales",
    header: { number: "T1-00001", date: "2026-12-15", status: "posted", total: 1000 },
    children: { sale_lines: [{ itemId: item.id ?? null, quantity: 2 }] },
    derived: {
      vouchers: [{ id: "vSALE", sourceId: "SALE", narration: "provisional" }],
      voucher_lines: [
        { id: "l1SALE", voucherId: "vSALE", debit: 1000, credit: 0 },
        { id: "l2SALE", voucherId: "vSALE", debit: 0, credit: 1000 },
        { id: "extraSALE", voucherId: "vSALE", debit: 0, credit: 0 },
      ],
    },
  });
};

describe("documents", () => {
  it("replaces provisional derived rows with the server's rows when accepted", async () => {
    const remote = createFakeRemote({ onDocumentAccepted: postVouchers });
    const { engine } = await device({ remote });
    remote.setOffline(true);
    const listener = vi.fn();
    engine.subscribe(["voucher_lines"], listener);
    const sale = await engine.postDocument({
      table: "sales",
      header: { id: "SALE", number: "T1-00001", date: "2026-12-15", total: 1000 },
      children: { sale_lines: [{ itemId: "ITEM", quantity: 2 }] },
      derived: {
        vouchers: [{ id: "vSALE", sourceId: "SALE", narration: "provisional" }],
        voucher_lines: [
          { id: "l1SALE", voucherId: "vSALE", debit: 1000, credit: 0 },
          { id: "extraSALE", voucherId: "vSALE", debit: 5, credit: 0 },
        ],
      },
    });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(sale).toMatchObject({ id: "SALE", status: "draft" });
    expect(await engine.rows("sale_lines", { where: { saleId: "SALE" } })).toHaveLength(1);
    expect(await engine.get("vouchers", "vSALE")).toMatchObject({ narration: "provisional" });
    expect(engine.status().pending).toBe(1);
    remote.setOffline(false);
    await engine.syncNow();
    expect(remote.get("sales", "SALE")).toBeDefined();
    expect(remote.rows("sale_lines")).toHaveLength(1);
    expect(remote.rows("vouchers")).toHaveLength(1);
    expect(await engine.get("vouchers", "vSALE")).toMatchObject({ narration: "posted by server", deviceId: "server" });
    expect((await engine.rows("voucher_lines")).map((row) => row.id).sort()).toEqual(["l1SALE", "l2SALE"]);
    expect(engine.status().pending).toBe(0);
  });

  it("marks a rejected document, removes its derived rows and lists the rejection", async () => {
    const remote = createFakeRemote({ validateDocument: () => ["Payment is larger than the amount owed"] });
    const { engine } = await device({ remote });
    const rejections = vi.fn();
    engine.subscribe([REJECTIONS_TABLE], rejections);
    remote.setOffline(true);
    const sale = await sell(engine);
    remote.setOffline(false);
    await engine.syncNow();
    expect(await engine.get("sales", String(sale.id))).toMatchObject({ status: "rejected" });
    expect(await engine.rows("vouchers")).toEqual([]);
    expect(await engine.rows("voucher_lines")).toEqual([]);
    expect(await engine.rows("sale_lines")).toHaveLength(1);
    const [rejection] = await engine.rejections();
    expect(rejection).toMatchObject({ table: "sales", rowId: sale.id, problems: ["Payment is larger than the amount owed"] });
    expect(rejections).toHaveBeenCalledTimes(1);
    expect(engine.status().pending).toBe(0);
    expect(remote.get("sales", String(sale.id))).toBeUndefined();
    await engine.dismissRejection(String(rejection?.id));
    expect(await engine.rejections()).toEqual([]);
  });

  it("pulls documents with their lines and keeps server-origin tables pull-only", async () => {
    const remote = createFakeRemote({ onDocumentAccepted: postVouchers });
    const a = await device({ remote, id: "a" });
    const b = await device({ remote, id: "b" });
    const sale = await sell(a.engine);
    await a.engine.syncNow();
    await b.engine.syncNow();
    expect(await b.engine.get("sales", String(sale.id))).toMatchObject({ number: "T1-00001", status: "posted" });
    expect(await b.engine.rows("sale_lines", { where: { saleId: String(sale.id) } })).toHaveLength(1);
    expect(await b.engine.rows("voucher_lines", { where: { voucherId: `v${sale.id}` } })).toHaveLength(2);
    expect(remote.calls().upsert).toBe(1);
    expect(remote.calls().create).toBeUndefined();
  });
});
