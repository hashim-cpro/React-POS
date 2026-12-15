import { describe, expect, it } from "vitest";
import { defaultChartOfAccounts, defaultPaymentMethods } from "@orderup/domain";
import { handlePostDocument } from "../../functions/post-document/handle.ts";
import { createMemoryStore, type Row } from "../../functions/shared/store.ts";

const NOW = "2026-03-01T10:00:00.000Z";

const seededStore = () => {
  const accounts: Row[] = defaultChartOfAccounts().map((account) => ({ id: `acc_${account.code}`, code: account.code, name: account.name, kind: account.kind, systemKey: account.systemKey }));
  const accountFor = (key: string) => String(accounts.find((account) => account["systemKey"] === key)?.["id"]);
  const methods: Row[] = defaultPaymentMethods().map((method, position) => ({ id: `pm_${position}`, name: method.name, kind: method.kind, accountId: accountFor(method.systemKey) }));
  return createMemoryStore({ accounts, payment_methods: methods, expense_categories: [] });
};

const purchase = {
  table: "purchases",
  header: {
    id: "pur1",
    number: "P-T1-00001",
    date: "2026-03-01",
    status: "draft",
    partyId: "sup1",
    supplierBillNumber: "4471",
    locationId: "loc1",
    subtotal: 200_000,
    discountAmount: 0,
    taxAmount: 0,
    total: 200_000,
    freightAmount: 0,
    paidAmount: 0,
  },
  children: {
    purchase_lines: [
      { id: "pl1", purchaseId: "pur1", itemId: "item1", unitFactor: 1, quantity: 10, baseQuantity: 10, unitCost: 20_000, discountAmount: 0, taxAmount: 0, lineTotal: 200_000, position: 1 },
    ],
    purchase_tenders: [],
  },
};

const payment = (amount: number, id = "pay1") => ({
  table: "payments",
  header: { id, number: `PAY-T1-${id}`, date: "2026-09-01", status: "draft", direction: "made", partyId: "sup1", methodId: "pm_0", amount },
  children: { payment_allocations: [{ id: `${id}_a1`, paymentId: id, targetTable: "purchases", targetId: "pur1", amount }] },
});

const rows = (store: ReturnType<typeof seededStore>, table: string) => [...(store.tables.get(table)?.values() ?? [])];

describe("post-document", () => {
  it("posts a credit purchase with a balanced voucher and stock movements", async () => {
    const store = seededStore();
    expect(await handlePostDocument(purchase, store, { now: NOW, staffId: "staff1" })).toEqual({ accepted: true });
    const lines = rows(store, "voucher_lines");
    const sum = (key: string) => lines.reduce((total, line) => total + Number(line[key]), 0);
    expect(sum("debit")).toBe(200_000);
    expect(sum("credit")).toBe(200_000);
    expect(lines.some((line) => line["partyId"] === "sup1" && line["credit"] === 200_000)).toBe(true);
    expect(rows(store, "stock_movements").map((movement) => movement["quantity"])).toEqual([10]);
    expect(rows(store, "purchases")[0]?.["status"]).toBe("posted");
  });

  it("accepts a repeated submission without writing twice", async () => {
    const store = seededStore();
    await handlePostDocument(purchase, store, { now: NOW });
    expect(await handlePostDocument(purchase, store, { now: NOW })).toEqual({ accepted: true });
    expect(rows(store, "stock_movements")).toHaveLength(1);
  });

  it("rejects paying a supplier more than the bill still owes", async () => {
    const store = seededStore();
    await handlePostDocument(purchase, store, { now: NOW });
    expect(await handlePostDocument(payment(150_000), store, { now: NOW })).toEqual({ accepted: true });
    const outcome = await handlePostDocument(payment(60_000, "pay2"), store, { now: NOW });
    expect(outcome.accepted).toBe(false);
  });

  it("reverses a posted document and marks it reversed", async () => {
    const store = seededStore();
    await handlePostDocument(purchase, store, { now: NOW });
    const reversal = {
      table: "reversals",
      header: { id: "rev1", number: "REV-T1-00001", date: "2026-03-02", status: "draft", sourceTable: "purchases", sourceId: "pur1", reason: "Entered twice" },
      children: {},
    };
    expect(await handlePostDocument(reversal, store, { now: NOW })).toEqual({ accepted: true });
    expect(rows(store, "purchases")[0]?.["status"]).toBe("reversed");
    expect(rows(store, "stock_movements").reduce((total, movement) => total + Number(movement["quantity"]), 0)).toBe(0);
    expect((await handlePostDocument({ ...reversal, header: { ...reversal.header, id: "rev2" } }, store, { now: NOW })).accepted).toBe(false);
  });

  it("rejects unknown tables and child tables", async () => {
    const store = seededStore();
    expect((await handlePostDocument({ table: "parties", header: { id: "x" }, children: {} }, store, { now: NOW })).accepted).toBe(false);
    expect((await handlePostDocument({ ...purchase, children: { sale_lines: [] } }, store, { now: NOW })).accepted).toBe(false);
  });
});
