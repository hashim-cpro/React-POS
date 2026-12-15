import { afterEach, describe, expect, it } from "vitest";
import { post, seedSystemRows } from "@orderup/books";
import { compose, createEngine } from "@orderup/sync";
import { createFakeRemote } from "@orderup/sync/adapters/fakeRemote";
import { sqliteWasmMemory } from "@orderup/sync/adapters/sqliteWasmMemory";
import { defaultSchema } from "@orderup/backend/schema";
import { systemRows } from "@orderup/backend/seed/system";
import { readPartyKhata } from "../src/data/khata/partyKhata";
import { purchaseDocument } from "../src/data/purchases/documents";

const engines = [];

afterEach(async () => {
  await Promise.all(engines.splice(0).map((engine) => engine.stop()));
});

const setup = async () => {
  const engine = createEngine({ manifest: compose(defaultSchema), storage: sqliteWasmMemory(), remote: createFakeRemote(), device: { id: "till1" }, pollIntervalMs: 0 });
  engines.push(engine);
  await engine.start();
  await seedSystemRows(engine, systemRows());
  return engine;
};

const draft = (date, invoiceNo, cost, payment = "credit", paid = "") => ({ supplier: "Kamran Brothers", invoiceNo, date, freight: "", payment, paid, lines: [{ name: "Brake pad", quantity: 10, cost, sellPrice: 0 }] });

describe("supplier khata read by the web app", () => {
  it("lists every unpaid bill with the supplier's bill number and the balance you owe", async () => {
    const engine = await setup();
    const supplier = await engine.insert("parties", { name: "Kamran Brothers", isCustomer: false, isSupplier: true, termsDays: 30 });
    const item = await engine.insert("items", { name: "Brake pad" });
    const lines = (cost) => [{ productId: item.id, name: "Brake pad", quantity: 10, cost }];
    await post(engine, purchaseDocument({ id: "bill1", number: "P-T1-00001", draft: draft("2026-07-01", "KB-101", 1500), supplier, lines: lines(1500) }));
    await post(engine, purchaseDocument({ id: "bill2", number: "P-T1-00002", draft: draft("2026-11-20", "KB-188", 2000, "part", "5000"), supplier, lines: lines(2000) }));

    const khata = await readPartyKhata(engine, supplier.id, "2026-06-01", "2026-12-15");

    expect(khata.closing).toBe(-30000);
    expect(khata.unpaid.map((bill) => [bill.number, bill.reference, bill.remaining])).toEqual([
      ["P-T1-00001", "KB-101", 15000],
      ["P-T1-00002", "KB-188", 15000],
    ]);
    expect(khata.unpaid[0].overdueDays).toBeGreaterThan(0);
    expect(khata.entries.at(-1).balance).toBe(-30000);
  });
});
