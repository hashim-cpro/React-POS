import { describe, expect, it } from "vitest";
import { postDocument, reverseDocument, validateDocument, type Reversal, type ReversalDocument, type SaleDocument } from "../src/index.ts";
import { context, header, sale, saleLine, totals } from "./fixtures.ts";

const original: SaleDocument = {
  table: "sales",
  header: sale({ partyId: "cust_1", paidAmount: 0, termsDays: 15 }),
  lines: [saleLine()],
  tenders: [],
};

const posted = postDocument(original, context);

const reversal: Reversal = { id: "rev_1", ...header, number: "REV-T1-00001", date: "2026-03-05", sourceTable: "sales", sourceId: "sale_1", reason: "Wrong customer" };

const reversalDocument = (source: Partial<ReversalDocument["source"]> = {}, overrides: Partial<Reversal> = {}): ReversalDocument => ({
  table: "reversals",
  header: { ...reversal, ...overrides },
  source: { table: "sales", id: "sale_1", status: "posted", voucher: posted.voucher, voucherLines: posted.voucherLines, stockMovements: posted.stockMovements, ...source },
});

describe("reversing a document", () => {
  it("swaps debits and credits and links back to the voucher", () => {
    const result = postDocument(reversalDocument(), context);
    expect(result.voucher).toMatchObject({ id: "v_rev_1", kind: "reversal", reversesVoucherId: "v_sale_1", sourceTable: "reversals", sourceId: "rev_1", number: "REV-T1-00001", date: "2026-03-05", narration: "Wrong customer" });
    expect(result.voucherLines.map((line) => [line.accountId, line.debit, line.credit])).toEqual(posted.voucherLines.map((line) => [line.accountId, line.credit, line.debit]));
    expect(result.voucherLines.map((line) => line.id)).toEqual(["v_rev_1_1", "v_rev_1_2", "v_rev_1_3", "v_rev_1_4"]);
    expect(result.voucherLines[0]).toMatchObject({ partyId: "cust_1", dueDate: "2026-03-16", reference: "REV-T1-00001 / S-T1-00042", date: "2026-03-05" });
    expect(totals(result).debit).toBe(totals(result).credit);
  });

  it("produces opposite stock movements", () => {
    const result = reverseDocument(posted.voucher, posted.voucherLines, posted.stockMovements, reversal);
    expect(result.stockMovements).toEqual([
      { id: "m_rev_1_1", itemId: "item_1", locationId: "loc_shop", quantity: 2, unitCost: 30_000, reason: "sale", sourceTable: "reversals", sourceId: "rev_1", lineId: "sl_1", date: "2026-03-05" },
    ]);
  });

  it("nets every account and stock to zero", () => {
    const result = postDocument(reversalDocument(), context);
    const net = new Map<string, number>();
    [...posted.voucherLines, ...result.voucherLines].forEach((line) => net.set(line.accountId, (net.get(line.accountId) ?? 0) + line.debit - line.credit));
    expect([...net.values()].every((value) => value === 0)).toBe(true);
    expect([...posted.stockMovements, ...result.stockMovements].reduce((total, movement) => total + movement.quantity, 0)).toBe(0);
  });

  it("reverses a transfer, which has no voucher", () => {
    const result = reverseDocument(null, [], [{ id: "m_tr_1_1", itemId: "i", locationId: "a", quantity: -1, unitCost: 5, reason: "transfer_out", sourceTable: "transfers", sourceId: "tr_1", date: "2026-03-01" }], reversal);
    expect(result.voucher).toBeNull();
    expect(result.stockMovements[0]).toMatchObject({ quantity: 1, reason: "transfer_out", id: "m_rev_1_1" });
    expect(result.stockMovements[0]).not.toHaveProperty("lineId");
  });

  it("is valid for a posted, unreversed source", () => {
    expect(validateDocument(reversalDocument(), context)).toEqual({ ok: true });
  });

  it("refuses a source that is not posted", () => {
    const result = validateDocument(reversalDocument({ status: "draft" }), context);
    expect(result).toEqual({ ok: false, problems: ["only a posted document can be reversed, this one is draft"] });
  });

  it("refuses a source that is already reversed", () => {
    expect(validateDocument(reversalDocument({ reversalVoucherId: "v_rev_0" }), context)).toEqual({ ok: false, problems: ["this document has already been reversed"] });
  });

  it("refuses a mismatched source", () => {
    const result = validateDocument(reversalDocument({ id: "sale_2" }), context);
    expect(result.ok).toBe(false);
  });

  it("refuses reversing a reversal", () => {
    const reversed = postDocument(reversalDocument(), context);
    const result = validateDocument(
      { table: "reversals", header: { ...reversal, id: "rev_2", sourceTable: "reversals", sourceId: "rev_1" }, source: { table: "reversals", id: "rev_1", status: "posted", ...reversed } },
      context,
    );
    expect(result.ok).toBe(false);
  });

  it("refuses lines from another voucher and empty sources", () => {
    expect(validateDocument(reversalDocument({ voucherLines: posted.voucherLines.map((line) => ({ ...line, voucherId: "v_other" })) }), context).ok).toBe(false);
    expect(validateDocument(reversalDocument({ voucher: null, voucherLines: [], stockMovements: [] }), context).ok).toBe(false);
  });
});
