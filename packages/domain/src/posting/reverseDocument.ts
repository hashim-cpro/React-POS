import type { PostingResult } from "../types/documents.ts";
import type { StockMovement, Voucher, VoucherLine } from "../types/ledger.ts";
import type { Reversal } from "../types/money.ts";
import type { PostingContext } from "./context.ts";
import { buildMovements } from "./movements.ts";
import { movementSource } from "./spec.ts";
import { documentReference } from "./terms.ts";
import { buildVoucher, debit } from "./voucher.ts";

export const REVERSAL_TABLE = "reversals";

const NO_CONTEXT: Pick<PostingContext, "postedBy" | "branchId"> = {};

export const reverseDocument = (
  voucher: Voucher | null,
  lines: readonly VoucherLine[],
  movements: readonly StockMovement[],
  reversal: Reversal,
  context: Pick<PostingContext, "postedBy" | "branchId"> = NO_CONTEXT,
): PostingResult => {
  const built = voucher
    ? buildVoucher(
        {
          documentId: reversal.id,
          sourceTable: REVERSAL_TABLE,
          kind: "reversal",
          number: reversal.number,
          date: reversal.date,
          reference: documentReference(reversal.number, voucher.number),
          narration: reversal.reason ?? reversal.note ?? null,
          reversesVoucherId: voucher.id,
          branchId: reversal.branchId ?? voucher.branchId ?? context.branchId ?? null,
          postedBy: context.postedBy ?? null,
        },
        [...lines]
          .sort((first, second) => first.position - second.position)
          .map((line) => debit(line.accountId, line.credit - line.debit, { partyId: line.partyId ?? null, dueDate: line.dueDate ?? null })),
      )
    : { voucher: null, voucherLines: [] };
  const stockMovements = buildMovements(
    movementSource(REVERSAL_TABLE, reversal),
    movements.map((movement) => ({
      itemId: movement.itemId,
      locationId: movement.locationId,
      quantity: -movement.quantity,
      unitCost: movement.unitCost,
      reason: movement.reason,
      lineId: movement.lineId ?? null,
    })),
  );
  return { ...built, stockMovements };
};
