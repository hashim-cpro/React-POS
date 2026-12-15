import { REVERSAL_TABLE } from "../posting/reverseDocument.ts";
import type { ReversalDocument } from "../types/documents.ts";
import { check, requiredText } from "./checks.ts";

export const reversalProblems = ({ header, source }: ReversalDocument): string[] => {
  const voucher = source.voucher;
  return [
    ...requiredText("source table", header.sourceTable),
    ...requiredText("source document", header.sourceId),
    ...check(source.table === header.sourceTable && source.id === header.sourceId, "the source document does not match the reversal"),
    ...check(header.sourceTable !== REVERSAL_TABLE, "a reversal cannot be reversed; post the document again instead"),
    ...check(source.status === "posted", `only a posted document can be reversed, this one is ${source.status}`),
    ...check(!source.reversalVoucherId, "this document has already been reversed"),
    ...check(!voucher || (voucher.sourceTable === source.table && voucher.sourceId === source.id), "the voucher does not belong to the source document"),
    ...check(!voucher || !voucher.reversesVoucherId, "a reversal voucher cannot be reversed"),
    ...check(
      source.voucherLines.every((line) => line.voucherId === voucher?.id),
      "every voucher line must belong to the source voucher",
    ),
    ...check(
      source.stockMovements.every((movement) => movement.sourceTable === source.table && movement.sourceId === source.id),
      "every stock movement must belong to the source document",
    ),
    ...check(voucher !== null || source.stockMovements.length > 0, "the source document posted nothing to reverse"),
  ];
};
