import { postDocument } from "../posting/postDocument.ts";
import { toResult, type ValidationResult } from "../result.ts";
import type { PostableDocument } from "../types/documents.ts";
import { headerProblems } from "./checks.ts";
import type { ValidationContext } from "./context.ts";
import {
  cashCountProblems,
  cashMovementProblems,
  chequeEventProblems,
  expenseProblems,
  instalmentPlanProblems,
  journalEntryProblems,
  openingBalanceProblems,
  paymentProblems,
} from "./moneyDocuments.ts";
import { reversalProblems } from "./reversalDocuments.ts";
import { stockAdjustmentProblems, stockCountProblems, transferProblems } from "./stockDocuments.ts";
import { purchaseProblems, purchaseReturnProblems, saleProblems, saleReturnProblems } from "./tradeDocuments.ts";

const documentProblems = (document: PostableDocument, context: ValidationContext): string[] => {
  switch (document.table) {
    case "sales":
      return saleProblems(document);
    case "sale_returns":
      return saleReturnProblems(document);
    case "purchases":
      return purchaseProblems(document);
    case "purchase_returns":
      return purchaseReturnProblems(document);
    case "payments":
      return paymentProblems(document, context);
    case "expenses":
      return expenseProblems(document);
    case "opening_balances":
      return openingBalanceProblems(document);
    case "journal_entries":
      return journalEntryProblems(document);
    case "cheque_events":
      return chequeEventProblems(document);
    case "instalment_plans":
      return instalmentPlanProblems(document);
    case "cash_counts":
      return cashCountProblems(document);
    case "cash_movements":
      return cashMovementProblems(document, context);
    case "stock_adjustments":
      return stockAdjustmentProblems(document);
    case "stock_counts":
      return stockCountProblems(document);
    case "transfers":
      return transferProblems(document);
    case "reversals":
      return reversalProblems(document);
  }
};

const postingProblems = (document: PostableDocument, context: ValidationContext): string[] => {
  try {
    postDocument(document, context);
    return [];
  } catch (error) {
    return [error instanceof Error ? error.message : String(error)];
  }
};

export const validateDocument = (document: PostableDocument, context: ValidationContext): ValidationResult => {
  const problems = [...headerProblems(document.header), ...documentProblems(document, context)];
  return toResult(problems.length > 0 ? problems : postingProblems(document, context));
};
