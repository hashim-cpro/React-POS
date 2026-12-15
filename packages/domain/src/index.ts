export { InvariantError, MoneyError, PostingError } from "./errors.ts";
export { toResult, type ValidationResult } from "./result.ts";
export { addDays, addMonths, daysBetween, isIsoDate } from "./dates.ts";
export {
  MAX_DOCUMENT_ID_LENGTH,
  MAX_ROW_ID_LENGTH,
  allocationIdFor,
  instalmentDueIdFor,
  isValidDocumentId,
  isValidRowId,
  movementIdFor,
  voucherIdFor,
  voucherLineIdFor,
} from "./ids.ts";

export { assertPaisa, isPaisa, sumPaisa } from "./money/paisa.ts";
export { divideRounded, multiplyDivideRounded } from "./money/rounding.ts";
export { assertQuantity, isValidQuantity, multiplyQuantity, unitAmountFor } from "./money/quantity.ts";
export { parseMoney, type MoneyParseResult } from "./money/parse.ts";
export { formatAmount, formatMoney } from "./money/format.ts";
export { BASIS_POINTS, basisPointsOf, taxInsideInclusive, taxOnExclusive } from "./money/tax.ts";
export { lineAmounts, type LineAmounts, type LineInput } from "./money/line.ts";
export { splitAmount, splitProportionally } from "./money/split.ts";

export { ACCOUNT_KINDS, PARTY_ACCOUNTS, SYSTEM_ACCOUNTS, type AccountKind, type SystemAccountKey } from "./accounts/systemAccounts.ts";
export { defaultChartOfAccounts, defaultExpenseCategories, type ChartAccount, type DefaultExpenseCategory } from "./accounts/chartOfAccounts.ts";
export { PAYMENT_METHOD_KINDS, defaultPaymentMethods, type DefaultPaymentMethod, type PaymentMethodKind } from "./accounts/paymentMethods.ts";

export * from "./types/rows.ts";
export * from "./types/ledger.ts";
export * from "./types/trade.ts";
export * from "./types/money.ts";
export * from "./types/stock.ts";
export * from "./types/documents.ts";

export { partyAccountIds, type PostingContext } from "./posting/context.ts";
export { postDocument } from "./posting/postDocument.ts";
export { REVERSAL_TABLE, reverseDocument } from "./posting/reverseDocument.ts";
export { creditDueDate, documentReference, MAX_REFERENCE_LENGTH } from "./posting/terms.ts";
export { averageCost, quantityOnHand } from "./stock/averageCost.ts";

export { validateDocument } from "./validation/validateDocument.ts";
export type { ValidationContext } from "./validation/context.ts";
export {
  allocationProblems,
  assertAllocationsWithinOwed,
  assertBalanced,
  assertValidPosting,
  balanceProblems,
  integerProblems,
  movementProblems,
  rowIdProblems,
  voucherLineProblems,
  type AllocationAmount,
  type LedgerAmounts,
  type OwedTarget,
} from "./validation/invariants.ts";

export { allocatedTo, outstanding, type AllocatedAmount, type TargetRef } from "./allocation/outstanding.ts";
export { allocatePayment, oldestFirst, type AllocationPlan, type AllocationRequest, type OpenTarget } from "./allocation/allocate.ts";

export { partyBalance, type OwedToUs, type PartyLine } from "./statements/sign.ts";
export { statement, type Statement, type StatementEntry } from "./statements/statement.ts";
export { dueDateOf, type DatedAmount, type TermsByParty } from "./statements/dueDates.ts";
export { unpaidDocuments, type OpenDocument, type UnpaidDocument } from "./statements/unpaid.ts";
export { AGEING_BUCKETS, ageing, bucketFor, type Ageing, type AgeingBucket, type AgeingBuckets, type AgeingItem } from "./statements/ageing.ts";
export { compareStatement, documentsOf, type CheckLine, type OurDocument, type StatementComparison, type TheirLine } from "./statements/compare.ts";

export { financedAmount, instalmentSchedule, nthDueDate, type SchedulePlan } from "./instalments/schedule.ts";
export { instalmentStatus, type DueState, type DueStatus, type InstalmentStatus } from "./instalments/status.ts";

export { creditCheck, type CreditCheck } from "./credit.ts";
export { DOCUMENT_NUMBER_DIGITS, DOCUMENT_PREFIXES, formatDocumentNumber, parseDocumentNumber, type DocumentNumber } from "./numbering.ts";
export { postingContextFrom, type ContextRows } from "./posting/contextFrom.ts";
export { DOCUMENT_CHILD_TABLES, isDocumentType, toPostableDocument, toStoredDocument, type StoredDocument, type StoredRow } from "./documentTables.ts";
