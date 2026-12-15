import type { CashCountDocument, CashMovementDocument, PostingResult } from "../types/documents.ts";
import type { PostingContext } from "./context.ts";
import { accountOf, voucherSpec } from "./spec.ts";
import { buildVoucher, credit, debit } from "./voucher.ts";

export const postCashCount = ({ header }: CashCountDocument, context: PostingContext): PostingResult => {
  const account = accountOf(context);
  const surplus = header.countedAmount - header.expectedAmount;
  const built = buildVoucher(voucherSpec("cash_counts", header, "cash", context), [debit(account("cash"), surplus), credit(account("cash_short_over"), surplus)]);
  return { ...built, stockMovements: [] };
};

export const postCashMovement = ({ header }: CashMovementDocument, context: PostingContext): PostingResult => {
  const signed = header.direction === "in" ? header.amount : -header.amount;
  const built = buildVoucher(voucherSpec("cash_movements", header, "cash", context), [debit(accountOf(context)("cash"), signed), credit(header.accountId, signed)]);
  return { ...built, stockMovements: [] };
};
