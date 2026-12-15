import type { PostableDocument, PostingResult } from "../types/documents.ts";
import { assertValidPosting } from "../validation/invariants.ts";
import { postChequeEvent } from "./cheques.ts";
import { postCashCount, postCashMovement } from "./cash.ts";
import type { PostingContext } from "./context.ts";
import { postInstalmentPlan } from "./instalments.ts";
import { postExpense, postJournalEntry, postOpeningBalance, postPayment } from "./money.ts";
import { postPurchase, postPurchaseReturn } from "./purchases.ts";
import { reverseDocument } from "./reverseDocument.ts";
import { postSale, postSaleReturn } from "./sales.ts";
import { postStockAdjustment, postStockCount, postTransfer } from "./stock.ts";

const post = (document: PostableDocument, context: PostingContext): PostingResult => {
  switch (document.table) {
    case "sales":
      return postSale(document, context);
    case "sale_returns":
      return postSaleReturn(document, context);
    case "purchases":
      return postPurchase(document, context);
    case "purchase_returns":
      return postPurchaseReturn(document, context);
    case "payments":
      return postPayment(document, context);
    case "expenses":
      return postExpense(document, context);
    case "opening_balances":
      return postOpeningBalance(document, context);
    case "journal_entries":
      return postJournalEntry(document, context);
    case "cheque_events":
      return postChequeEvent(document, context);
    case "instalment_plans":
      return postInstalmentPlan(document, context);
    case "cash_counts":
      return postCashCount(document, context);
    case "cash_movements":
      return postCashMovement(document, context);
    case "stock_adjustments":
      return postStockAdjustment(document, context);
    case "stock_counts":
      return postStockCount(document, context);
    case "transfers":
      return postTransfer(document);
    case "reversals":
      return reverseDocument(document.source.voucher, document.source.voucherLines, document.source.stockMovements, document.header, context);
  }
};

export const postDocument = (document: PostableDocument, context: PostingContext): PostingResult => {
  const result = post(document, context);
  assertValidPosting(result.voucherLines, result.stockMovements);
  return result;
};
