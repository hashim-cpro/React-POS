import type { ExpenseDocument, JournalEntryDocument, OpeningBalanceDocument, PaymentDocument, PostingResult } from "../types/documents.ts";
import { expenseCategoryAccount, type PostingContext } from "./context.ts";
import { accountOf, methodOf, tenderAccount, voucherSpec } from "./spec.ts";
import { buildVoucher, credit, debit } from "./voucher.ts";

const withoutStock = (built: Omit<PostingResult, "stockMovements">): PostingResult => ({ ...built, stockMovements: [] });

export const postPayment = ({ header }: PaymentDocument, context: PostingContext): PostingResult => {
  const account = accountOf(context);
  const spec = voucherSpec("payments", header, header.direction === "received" ? "payment_received" : "payment_made", context, header.reference);
  const party = { partyId: header.partyId };
  return withoutStock(
    header.direction === "received"
      ? buildVoucher(spec, [debit(tenderAccount(context, header, "in"), header.amount), credit(account("receivables"), header.amount, party)])
      : buildVoucher(spec, [debit(account("payables"), header.amount, party), credit(tenderAccount(context, header, "out"), header.amount)]),
  );
};

export const postExpense = ({ header }: ExpenseDocument, context: PostingContext): PostingResult => {
  const account = accountOf(context);
  return withoutStock(
    buildVoucher(voucherSpec("expenses", header, "expense", context, header.reference), [
      debit(() => expenseCategoryAccount(context, header.categoryId), header.amount - header.taxAmount),
      debit(account("sales_tax_payable"), header.taxAmount),
      header.methodId
        ? credit(methodOf(context)(header.methodId), header.amount)
        : credit(account("payables"), header.amount, { partyId: header.partyId ?? null, dueDate: header.dueDate ?? null }),
    ]),
  );
};

export const postOpeningBalance = ({ header }: OpeningBalanceDocument, context: PostingContext): PostingResult => {
  const account = accountOf(context);
  const signed = header.side === "receivable" ? header.amount : -header.amount;
  const partyAccount = account(header.side === "receivable" ? "receivables" : "payables");
  return withoutStock(
    buildVoucher(voucherSpec("opening_balances", header, "opening_balance", context), [
      debit(partyAccount, signed, { partyId: header.partyId, dueDate: header.dueDate ?? null }),
      credit(account("opening_balances"), signed),
    ]),
  );
};

export const postJournalEntry = ({ header, lines }: JournalEntryDocument, context: PostingContext): PostingResult =>
  withoutStock(
    buildVoucher(
      voucherSpec("journal_entries", header, "journal", context),
      lines.map((line) => debit(line.accountId, line.debit - line.credit, { partyId: line.partyId ?? null })),
    ),
  );
