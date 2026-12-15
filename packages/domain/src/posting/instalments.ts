import type { InstalmentPlanDocument, PostingResult } from "../types/documents.ts";
import type { PostingContext } from "./context.ts";
import { accountOf, voucherSpec } from "./spec.ts";
import { buildVoucher, credit, debit } from "./voucher.ts";

export const postInstalmentPlan = ({ header }: InstalmentPlanDocument, context: PostingContext): PostingResult => {
  const account = accountOf(context);
  const built = buildVoucher(voucherSpec("instalment_plans", header, "instalment", context), [
    debit(account("receivables"), header.markupAmount, { partyId: header.partyId }),
    credit(account("markup_income"), header.markupAmount),
  ]);
  return { ...built, stockMovements: [] };
};
