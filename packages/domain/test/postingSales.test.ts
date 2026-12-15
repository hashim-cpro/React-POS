import { describe, expect, it } from "vitest";
import { PostingError, postDocument, type SaleDocument, type SaleReturnDocument, type SaleReturnLine, type SaleTender } from "../src/index.ts";
import { context, entries, header, sale, saleLine, totals } from "./fixtures.ts";

const tender = (overrides: Partial<SaleTender> = {}): SaleTender => ({ id: "t_1", saleId: "sale_1", methodId: "pm_cash", amount: 100_000, ...overrides });

const saleDocument = (overrides: Partial<SaleDocument> = {}): SaleDocument => ({ table: "sales", header: sale(), lines: [saleLine()], tenders: [tender()], ...overrides });

describe("posting a sale", () => {
  it("posts a cash sale with cost of goods and stock out", () => {
    const result = postDocument(saleDocument(), context);
    expect(result.voucher).toMatchObject({ id: "v_sale_1", number: "S-T1-00042", kind: "sale", sourceTable: "sales", sourceId: "sale_1", branchId: "branch_1", postedBy: "staff_1" });
    expect(entries(result.voucherLines)).toEqual([
      { account: "cash", debit: 100_000 },
      { account: "sales", credit: 100_000 },
      { account: "cost_of_goods_sold", debit: 60_000 },
      { account: "inventory", credit: 60_000 },
    ]);
    expect(result.voucherLines.map((line) => line.id)).toEqual(["v_sale_1_1", "v_sale_1_2", "v_sale_1_3", "v_sale_1_4"]);
    expect(result.voucherLines.map((line) => line.position)).toEqual([1, 2, 3, 4]);
    expect(result.voucherLines.every((line) => line.reference === "S-T1-00042" && line.date === "2026-03-01")).toBe(true);
    expect(result.stockMovements).toEqual([
      { id: "m_sale_1_1", itemId: "item_1", locationId: "loc_shop", quantity: -2, unitCost: 30_000, reason: "sale", sourceTable: "sales", sourceId: "sale_1", lineId: "sl_1", date: "2026-03-01" },
    ]);
  });

  it("posts a credit sale to the party's receivable with a due date from terms", () => {
    const result = postDocument(saleDocument({ header: sale({ partyId: "cust_1", paidAmount: 0, termsDays: 30 }), tenders: [] }), context);
    const receivable = result.voucherLines.find((line) => line.accountId === "acc_receivables");
    expect(receivable).toMatchObject({ debit: 100_000, partyId: "cust_1", dueDate: "2026-03-31" });
    expect(result.voucherLines.filter((line) => line.partyId)).toHaveLength(1);
  });

  it("splits a part-paid sale between tenders and receivables", () => {
    const result = postDocument(
      saleDocument({
        header: sale({ partyId: "cust_1", paidAmount: 70_000, dueDate: "2026-04-15" }),
        tenders: [tender({ amount: 50_000 }), tender({ id: "t_2", methodId: "pm_jazz", amount: 20_000 })],
      }),
      context,
    );
    expect(entries(result.voucherLines).slice(0, 3)).toEqual([
      { account: "cash", debit: 50_000 },
      { account: "jazzcash", debit: 20_000 },
      { account: "receivables", debit: 30_000, partyId: "cust_1" },
    ]);
    expect(result.voucherLines[2]?.dueDate).toBe("2026-04-15");
  });

  it("shows the discount apart and credits sales tax", () => {
    const result = postDocument(
      saleDocument({
        header: sale({ subtotal: 100_000, discountAmount: 5_000, taxAmount: 17_000, total: 112_000, paidAmount: 112_000 }),
        lines: [saleLine({ taxAmount: 17_000, lineTotal: 117_000 })],
        tenders: [tender({ amount: 112_000 })],
      }),
      context,
    );
    expect(entries(result.voucherLines).slice(0, 4)).toEqual([
      { account: "cash", debit: 112_000 },
      { account: "discount_allowed", debit: 5_000 },
      { account: "sales", credit: 100_000 },
      { account: "sales_tax_payable", credit: 17_000 },
    ]);
    expect(totals(result).debit).toBe(totals(result).credit);
  });

  it("debits cheques in hand for a tender paid by cheque", () => {
    const result = postDocument(saleDocument({ tenders: [tender({ methodId: "pm_bank", chequeId: "chq_1" })] }), context);
    expect(result.voucherLines[0]?.accountId).toBe("acc_cheques_in_hand");
  });

  it("converts sale units to base units for stock and cost", () => {
    const result = postDocument(
      saleDocument({ lines: [saleLine({ quantity: 1, unitFactor: 12, baseQuantity: 12, unitPrice: 100_000, lineTotal: 100_000, unitCost: 5_000 })] }),
      context,
    );
    expect(result.stockMovements[0]?.quantity).toBe(-12);
    expect(result.voucherLines.find((line) => line.accountId === "acc_cost_of_goods_sold")?.debit).toBe(60_000);
  });

  it("skips cost lines when cost is unknown", () => {
    const result = postDocument(saleDocument({ lines: [saleLine({ unitCost: 0 })] }), context);
    expect(result.voucherLines).toHaveLength(2);
  });

  it("refuses an unpaid walk-in sale", () => {
    expect(() => postDocument(saleDocument({ tenders: [tender({ amount: 40_000 })] }), context)).toThrow(PostingError);
  });

  it("names the missing account when the chart is incomplete", () => {
    expect(() => postDocument(saleDocument(), { ...context, accounts: { cash: "acc_cash" } })).toThrow(/"sales"/);
    expect(() => postDocument(saleDocument({ tenders: [tender({ methodId: "pm_unknown" })] }), context)).toThrow(/pm_unknown/);
  });

  it("is deterministic", () => {
    expect(postDocument(saleDocument(), context)).toEqual(postDocument(saleDocument(), context));
  });
});

const returnLine = (overrides: Partial<SaleReturnLine> = {}): SaleReturnLine => ({
  id: "rl_1",
  returnId: "ret_1",
  itemId: "item_1",
  unitFactor: 1,
  quantity: 1,
  baseQuantity: 1,
  unitPrice: 50_000,
  discountAmount: 0,
  taxAmount: 0,
  lineTotal: 50_000,
  position: 1,
  unitCost: 30_000,
  ...overrides,
});

const saleReturn = (overrides: Partial<SaleReturnDocument["header"]> = {}): SaleReturnDocument => ({
  table: "sale_returns",
  header: { id: "ret_1", ...header, number: "SR-T1-00001", locationId: "loc_shop", subtotal: 50_000, discountAmount: 0, taxAmount: 0, total: 50_000, refundAmount: 50_000, refundMethodId: "pm_cash", ...overrides },
  lines: [returnLine()],
});

describe("posting a sale return", () => {
  it("refunds cash, reverses cost and brings stock back", () => {
    const result = postDocument(saleReturn(), context);
    expect(result.voucher?.kind).toBe("sale_return");
    expect(entries(result.voucherLines)).toEqual([
      { account: "sales", debit: 50_000 },
      { account: "cash", credit: 50_000 },
      { account: "inventory", debit: 30_000 },
      { account: "cost_of_goods_sold", credit: 30_000 },
    ]);
    expect(result.stockMovements[0]).toMatchObject({ quantity: 1, reason: "sale_return", unitCost: 30_000, id: "m_ret_1_1" });
  });

  it("credits the party's receivable for the unrefunded part, with discount and tax reversed", () => {
    const result = postDocument(
      {
        ...saleReturn({ partyId: "cust_1", refundAmount: 0, refundMethodId: null, discountAmount: 1_000, taxAmount: 8_330, total: 57_330 }),
        lines: [returnLine({ taxAmount: 8_330, lineTotal: 58_330 })],
      },
      context,
    );
    expect(entries(result.voucherLines).slice(0, 4)).toEqual([
      { account: "sales", debit: 50_000 },
      { account: "discount_allowed", credit: 1_000 },
      { account: "sales_tax_payable", debit: 8_330 },
      { account: "receivables", credit: 57_330, partyId: "cust_1" },
    ]);
  });

  it("refuses an unrefunded return without a party", () => {
    expect(() => postDocument(saleReturn({ refundAmount: 0 }), context)).toThrow(PostingError);
  });
});
