import { multiplyQuantity } from "../money/quantity.ts";
import type { PostingResult, StockAdjustmentDocument, StockCountDocument, TransferDocument } from "../types/documents.ts";
import type { DocumentHeader } from "../types/rows.ts";
import type { SystemAccountKey } from "../accounts/systemAccounts.ts";
import type { PostingContext } from "./context.ts";
import { buildMovements, type MovementDraft } from "./movements.ts";
import { accountOf, movementSource, voucherSpec } from "./spec.ts";
import { buildVoucher, credit, debit } from "./voucher.ts";

const valuedStockPosting = (table: string, header: DocumentHeader, drafts: readonly MovementDraft[], counterKey: SystemAccountKey, context: PostingContext): PostingResult => {
  const account = accountOf(context);
  const value = drafts.reduce((total, draft) => total + multiplyQuantity(draft.quantity, draft.unitCost), 0);
  const built = buildVoucher(voucherSpec(table, header, "stock", context), [debit(account("inventory"), value), credit(account(counterKey), value)]);
  return { ...built, stockMovements: buildMovements(movementSource(table, header), drafts) };
};

export const postStockAdjustment = ({ header, lines }: StockAdjustmentDocument, context: PostingContext): PostingResult => {
  const opening = header.reason === "opening";
  const drafts = lines.map(
    (line): MovementDraft => ({ itemId: line.itemId, locationId: header.locationId, quantity: line.quantity, unitCost: line.unitCost, reason: opening ? "opening" : "adjustment", lineId: line.id }),
  );
  return valuedStockPosting("stock_adjustments", header, drafts, opening ? "opening_balances" : "stock_adjustments", context);
};

export const postStockCount = ({ header, lines }: StockCountDocument, context: PostingContext): PostingResult => {
  const drafts = lines.map(
    (line): MovementDraft => ({
      itemId: line.itemId,
      locationId: header.locationId,
      quantity: line.countedQuantity - line.expectedQuantity,
      unitCost: line.unitCost,
      reason: "count",
      lineId: line.id,
    }),
  );
  return valuedStockPosting("stock_counts", header, drafts, "stock_adjustments", context);
};

export const postTransfer = ({ header, lines }: TransferDocument): PostingResult => ({
  voucher: null,
  voucherLines: [],
  stockMovements: buildMovements(
    movementSource("transfers", header),
    lines.flatMap((line): MovementDraft[] => [
      { itemId: line.itemId, locationId: header.fromLocationId, quantity: -line.quantity, unitCost: line.unitCost, reason: "transfer_out", lineId: line.id },
      { itemId: line.itemId, locationId: header.toLocationId, quantity: line.quantity, unitCost: line.unitCost, reason: "transfer_in", lineId: line.id },
    ]),
  ),
});
