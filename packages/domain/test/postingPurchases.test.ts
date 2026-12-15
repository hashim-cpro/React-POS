import { describe, expect, it } from "vitest";
import { postDocument, type PurchaseDocument, type PurchaseReturnDocument, type PurchaseTender } from "../src/index.ts";
import { context, entries, header, purchase, purchaseLine, totals } from "./fixtures.ts";

const purchaseDocument = (overrides: Partial<PurchaseDocument> = {}): PurchaseDocument => ({ table: "purchases", header: purchase(), lines: [purchaseLine()], tenders: [], ...overrides });

const tender = (overrides: Partial<PurchaseTender> = {}): PurchaseTender => ({ id: "pt_1", purchaseId: "pur_1", methodId: "pm_cash", amount: 50_000, ...overrides });

describe("posting a purchase", () => {
  it("posts a credit purchase to the supplier with the bill number in the reference", () => {
    const result = postDocument(purchaseDocument({ header: purchase({ termsDays: 180 }) }), context);
    expect(result.voucher).toMatchObject({ id: "v_pur_1", kind: "purchase", sourceTable: "purchases" });
    expect(entries(result.voucherLines)).toEqual([
      { account: "inventory", debit: 200_000 },
      { account: "payables", credit: 200_000, partyId: "supplier_1" },
    ]);
    expect(result.voucherLines[1]).toMatchObject({ reference: "P-T1-00012 / bill 4471", dueDate: "2026-08-28" });
    expect(result.stockMovements).toEqual([
      { id: "m_pur_1_1", itemId: "item_1", locationId: "loc_shop", quantity: 10, unitCost: 20_000, reason: "purchase", sourceTable: "purchases", sourceId: "pur_1", lineId: "pl_1", date: "2026-03-01" },
    ]);
  });

  it("uses the plain number when there is no supplier bill", () => {
    const result = postDocument(purchaseDocument({ header: purchase({ supplierBillNumber: null }) }), context);
    expect(result.voucherLines[0]?.reference).toBe("P-T1-00012");
  });

  it("credits tenders and leaves the rest payable", () => {
    const result = postDocument(
      purchaseDocument({ header: purchase({ paidAmount: 80_000 }), tenders: [tender(), tender({ id: "pt_2", methodId: "pm_bank", amount: 30_000 })] }),
      context,
    );
    expect(entries(result.voucherLines)).toEqual([
      { account: "inventory", debit: 200_000 },
      { account: "cash", credit: 50_000 },
      { account: "bank", credit: 30_000 },
      { account: "payables", credit: 120_000, partyId: "supplier_1" },
    ]);
  });

  it("credits cheques issued when paying by cheque", () => {
    const result = postDocument(purchaseDocument({ header: purchase({ paidAmount: 50_000 }), tenders: [tender({ chequeId: "chq_9", methodId: "pm_cheque" })] }), context);
    expect(result.voucherLines[1]?.accountId).toBe("acc_cheques_issued");
  });

  it("adds freight to inventory cost and spreads freight and bill discount over the lines", () => {
    const result = postDocument(
      purchaseDocument({
        header: purchase({ subtotal: 300_000, discountAmount: 3_000, taxAmount: 0, freightAmount: 6_000, total: 303_000 }),
        lines: [purchaseLine(), purchaseLine({ id: "pl_2", itemId: "item_2", quantity: 5, baseQuantity: 5, unitCost: 20_000, lineTotal: 100_000 })],
      }),
      context,
    );
    expect(entries(result.voucherLines)).toEqual([
      { account: "inventory", debit: 303_000 },
      { account: "payables", credit: 303_000, partyId: "supplier_1" },
    ]);
    expect(result.stockMovements.map((movement) => movement.unitCost)).toEqual([20_200, 20_200]);
  });

  it("takes input tax off sales tax payable", () => {
    const result = postDocument(
      purchaseDocument({ header: purchase({ taxAmount: 34_000, total: 234_000 }), lines: [purchaseLine({ taxAmount: 34_000, lineTotal: 234_000 })] }),
      context,
    );
    expect(entries(result.voucherLines)).toEqual([
      { account: "inventory", debit: 200_000 },
      { account: "sales_tax_payable", debit: 34_000 },
      { account: "payables", credit: 234_000, partyId: "supplier_1" },
    ]);
    expect(result.stockMovements[0]?.unitCost).toBe(20_000);
  });

  it("costs purchase units in base units", () => {
    const result = postDocument(purchaseDocument({ lines: [purchaseLine({ quantity: 2, unitFactor: 12, baseQuantity: 24, unitCost: 100_000 })] }), context);
    expect(result.stockMovements[0]).toMatchObject({ quantity: 24, unitCost: 8_333 });
    expect(totals(result).debit).toBe(200_000);
  });
});

const purchaseReturn = (overrides: Partial<PurchaseReturnDocument["header"]> = {}): PurchaseReturnDocument => ({
  table: "purchase_returns",
  header: { id: "pr_1", ...header, number: "PR-T1-00003", partyId: "supplier_1", supplierNoteNumber: "CN-8", locationId: "loc_shop", subtotal: 40_000, discountAmount: 0, taxAmount: 0, total: 40_000, refundAmount: 0, ...overrides },
  lines: [{ id: "prl_1", returnId: "pr_1", itemId: "item_1", unitFactor: 1, quantity: 2, baseQuantity: 2, unitCost: 20_000, discountAmount: 0, taxAmount: 0, lineTotal: 40_000, position: 1 }],
});

describe("posting a purchase return", () => {
  it("reduces what we owe the supplier and moves stock out", () => {
    const result = postDocument(purchaseReturn(), context);
    expect(result.voucher?.kind).toBe("purchase_return");
    expect(entries(result.voucherLines)).toEqual([
      { account: "payables", debit: 40_000, partyId: "supplier_1" },
      { account: "inventory", credit: 40_000 },
    ]);
    expect(result.voucherLines[0]?.reference).toBe("PR-T1-00003 / note CN-8");
    expect(result.stockMovements[0]).toMatchObject({ quantity: -2, unitCost: 20_000, reason: "purchase_return" });
  });

  it("takes a cash refund from the supplier", () => {
    const result = postDocument(purchaseReturn({ refundAmount: 40_000, refundMethodId: "pm_cash" }), context);
    expect(entries(result.voucherLines)).toEqual([
      { account: "cash", debit: 40_000 },
      { account: "inventory", credit: 40_000 },
    ]);
  });
});
