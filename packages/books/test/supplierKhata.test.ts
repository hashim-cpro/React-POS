import { afterEach, describe, expect, it } from "vitest";
import type { Purchase, PurchaseLine } from "@orderup/domain";
import { compose, createEngine, createId, type Engine, type Remote, type Row } from "@orderup/sync";
import { createFakeRemote } from "@orderup/sync/adapters/fakeRemote";
import { sqliteWasmMemory } from "@orderup/sync/adapters/sqliteWasmMemory";
import { defaultSchema } from "../../../backend/schema/index.ts";
import { SHOP_LOCATION_ID, systemRows } from "../../../backend/seed/foundation.ts";
import { handlePostDocument } from "../../../backend/functions/post-document/handle.ts";
import type { DocumentStore, Write } from "../../../backend/functions/shared/store.ts";
import { nextDocumentNumber, partyBalances, partyStatement, post, recordPayment, reverse, seedSystemRows, unpaidDocumentsOf } from "../src/index.ts";

const NOW = "2026-09-01T09:00:00.000Z";
const DEVICE = "till1";
const engines: Engine[] = [];

afterEach(async () => {
  await Promise.all(engines.splice(0).map((engine) => engine.stop()));
});

const setup = async () => {
  const server = createFakeRemote();
  const rowsOf = (table: string) => server.rows(table);
  const store: DocumentStore = {
    byIds: async (table, ids) => rowsOf(table).filter((row) => ids.includes(String(row["id"]))),
    where: async (table, column, values) => rowsOf(table).filter((row) => values.includes(row[column] ?? null)),
    all: async (table) => rowsOf(table),
    commit: async (writes: readonly Write[]) => {
      for (const write of writes) {
        const previous = rowsOf(write.table).find((row) => row["id"] === write.row["id"]) ?? {};
        server.write(write.table, { ...previous, ...write.row } as Row);
      }
    },
  };
  const remote: Remote = { ...server, postDocument: (submission) => handlePostDocument(submission, store, { now: NOW }) };
  for (const row of systemRows()) server.write(row.table, { ...row.values, id: row.id });
  const engine = createEngine({ manifest: compose(defaultSchema), storage: sqliteWasmMemory(), remote, device: { id: DEVICE }, now: () => NOW, pollIntervalMs: 0, retry: { baseMs: 5, maxMs: 20 } });
  engines.push(engine);
  await engine.start();
  await seedSystemRows(engine, systemRows());
  return { engine, server };
};

const bill = async (engine: Engine, partyId: string, itemId: string, date: string, supplierBillNumber: string, total: number) => {
  const id = createId();
  const header: Purchase = {
    id,
    number: await nextDocumentNumber(engine, DEVICE, "purchases"),
    date,
    status: "draft",
    partyId,
    supplierBillNumber,
    locationId: SHOP_LOCATION_ID,
    subtotal: total,
    discountAmount: 0,
    taxAmount: 0,
    total,
    freightAmount: 0,
    paidAmount: 0,
    termsDays: 180,
  };
  const line: PurchaseLine = { id: `${id}_1`, purchaseId: id, itemId, unitFactor: 1, quantity: 10, baseQuantity: 10, unitCost: total / 10, discountAmount: 0, taxAmount: 0, lineTotal: total, position: 1 };
  await post(engine, { table: "purchases", header, lines: [line], tenders: [] });
  return header;
};

describe("a supplier paid every six months", () => {
  it("tracks every bill, the amount owed, a part payment and a reversal across device and server", async () => {
    const { engine, server } = await setup();
    const supplier = await engine.insert("parties", { name: "Karachi Bearings", isCustomer: false, isSupplier: true, termsDays: 180 });
    const item = await engine.insert("items", { name: "Wheel bearing 6203", salePrice: 45_000 });
    const partyId = String(supplier.id);

    const march = await bill(engine, partyId, String(item.id), "2026-03-01", "KB-4471", 200_000);
    const june = await bill(engine, partyId, String(item.id), "2026-06-15", "KB-5120", 150_000);
    expect((await partyBalances(engine)).get(partyId)).toBe(-350_000);

    await engine.syncNow();
    expect(server.rows("purchases").map((row) => row["status"])).toEqual(["posted", "posted"]);
    expect((await partyBalances(engine)).get(partyId)).toBe(-350_000);

    const unpaid = await unpaidDocumentsOf(engine, partyId, "2026-09-01");
    expect(unpaid.map((document) => [document.number, document.reference, document.remaining, document.overdueDays])).toEqual([
      [march.number, "KB-4471", 200_000, 4],
      [june.number, "KB-5120", 150_000, 0],
    ]);

    await recordPayment(engine, { direction: "made", partyId, methodId: "method-cash", amount: 250_000, date: "2026-09-01", deviceId: DEVICE });
    await engine.syncNow();
    expect((await partyBalances(engine)).get(partyId)).toBe(-100_000);
    expect((await unpaidDocumentsOf(engine, partyId, "2026-09-01")).map((document) => [document.reference, document.remaining])).toEqual([["KB-5120", 100_000]]);

    const year = await partyStatement(engine, partyId, "2026-01-01", "2026-12-31");
    expect(year.entries.map((entry) => entry.runningBalance)).toEqual([-200_000, -350_000, -100_000]);
    expect(year.entries[0]?.reference).toContain("KB-4471");
    expect((await partyStatement(engine, partyId, "2026-07-01", "2026-12-31")).openingBalance).toBe(-350_000);

    await reverse(engine, { table: "purchases", id: june.id, reason: "Supplier billed twice", date: "2026-09-01", deviceId: DEVICE });
    await engine.syncNow();
    expect(server.rows("purchases").find((row) => row["id"] === june.id)?.["status"]).toBe("reversed");
    expect((await partyBalances(engine)).get(partyId)).toBe(50_000);
    expect(await engine.rejections()).toEqual([]);
    expect(engine.status().pending).toBe(0);
  });
});
