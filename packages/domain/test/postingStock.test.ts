import { describe, expect, it } from "vitest";
import { postDocument, type StockAdjustmentDocument, type StockCountDocument, type TransferDocument } from "../src/index.ts";
import { context, entries, header } from "./fixtures.ts";

const adjustment = (reason: StockAdjustmentDocument["header"]["reason"], quantities: readonly number[]): StockAdjustmentDocument => ({
  table: "stock_adjustments",
  header: { id: "adj_1", ...header, locationId: "loc_shop", reason },
  lines: quantities.map((quantity, index) => ({ id: `al_${index}`, adjustmentId: "adj_1", itemId: `item_${index}`, quantity, unitCost: 1_000 })),
});

describe("posting stock adjustments", () => {
  it("writes off a loss", () => {
    const result = postDocument(adjustment("loss", [-3]), context);
    expect(result.voucher?.kind).toBe("stock");
    expect(entries(result.voucherLines)).toEqual([
      { account: "inventory", credit: 3_000 },
      { account: "stock_adjustments", debit: 3_000 },
    ]);
    expect(result.stockMovements[0]).toMatchObject({ quantity: -3, reason: "adjustment", id: "m_adj_1_1" });
  });

  it("brings opening stock in against opening balances", () => {
    const result = postDocument(adjustment("opening", [5, 3]), context);
    expect(entries(result.voucherLines)).toEqual([
      { account: "inventory", debit: 8_000 },
      { account: "opening_balances", credit: 8_000 },
    ]);
    expect(result.stockMovements.map((movement) => movement.reason)).toEqual(["opening", "opening"]);
  });

  it("nets gains and losses", () => {
    const result = postDocument(adjustment("correction", [2, -2]), context);
    expect(result.voucher).toBeNull();
    expect(result.stockMovements).toHaveLength(2);
  });
});

describe("posting stock counts", () => {
  const count = (lines: readonly [number, number][]): StockCountDocument => ({
    table: "stock_counts",
    header: { id: "sc_1", ...header, locationId: "loc_shop" },
    lines: lines.map(([expectedQuantity, countedQuantity], index) => ({ id: `scl_${index}`, countId: "sc_1", itemId: `item_${index}`, expectedQuantity, countedQuantity, unitCost: 2_000 })),
  });

  it("posts the difference between counted and expected", () => {
    const result = postDocument(count([[10, 8], [1_100, 1_101], [4, 4]]), context);
    expect(result.stockMovements.map((movement) => movement.quantity)).toEqual([-2, 1]);
    expect(result.stockMovements.every((movement) => movement.reason === "count")).toBe(true);
    expect(entries(result.voucherLines)).toEqual([
      { account: "inventory", credit: 2_000 },
      { account: "stock_adjustments", debit: 2_000 },
    ]);
  });
});

describe("posting transfers", () => {
  it("moves stock without a voucher", () => {
    const transfer: TransferDocument = {
      table: "transfers",
      header: { id: "tr_1", ...header, fromLocationId: "loc_store", toLocationId: "loc_shop" },
      lines: [{ id: "trl_1", transferId: "tr_1", itemId: "item_1", quantity: 4, unitCost: 900 }],
    };
    const result = postDocument(transfer, context);
    expect(result.voucher).toBeNull();
    expect(result.voucherLines).toEqual([]);
    expect(result.stockMovements).toEqual([
      { id: "m_tr_1_1", itemId: "item_1", locationId: "loc_store", quantity: -4, unitCost: 900, reason: "transfer_out", sourceTable: "transfers", sourceId: "tr_1", lineId: "trl_1", date: "2026-03-01" },
      { id: "m_tr_1_2", itemId: "item_1", locationId: "loc_shop", quantity: 4, unitCost: 900, reason: "transfer_in", sourceTable: "transfers", sourceId: "tr_1", lineId: "trl_1", date: "2026-03-01" },
    ]);
  });
});
