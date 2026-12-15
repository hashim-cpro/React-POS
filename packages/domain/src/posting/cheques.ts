import type { ChequeEventDocument, PostingResult } from "../types/documents.ts";
import type { PostingContext } from "./context.ts";
import { accountOf, voucherSpec } from "./spec.ts";
import { buildVoucher, credit, debit, type AccountRef, type LineDraft } from "./voucher.ts";

const settlementLines = ({ header, cheque }: ChequeEventDocument, context: PostingContext, bank: AccountRef): LineDraft[] => {
  const account = accountOf(context);
  const party = { partyId: cheque.partyId };
  if (header.event === "deposited") return [];
  if (cheque.direction === "received") {
    return header.event === "cleared"
      ? [debit(bank, cheque.amount), credit(account("cheques_in_hand"), cheque.amount)]
      : [debit(account("receivables"), cheque.amount, party), credit(account("cheques_in_hand"), cheque.amount)];
  }
  return header.event === "cleared"
    ? [debit(account("cheques_issued"), cheque.amount), credit(bank, cheque.amount)]
    : [debit(account("cheques_issued"), cheque.amount), credit(account("payables"), cheque.amount, party)];
};

export const postChequeEvent = (document: ChequeEventDocument, context: PostingContext): PostingResult => {
  const { header, cheque } = document;
  const bank = header.accountId ?? cheque.depositAccountId ?? accountOf(context)("bank");
  const built = buildVoucher(voucherSpec("cheque_events", header, "cheque", context, `cheque ${cheque.chequeNumber}`), [
    ...settlementLines(document, context, bank),
    debit(accountOf(context)("bank_charges"), header.chargeAmount),
    credit(bank, header.chargeAmount),
  ]);
  return { ...built, stockMovements: [] };
};
