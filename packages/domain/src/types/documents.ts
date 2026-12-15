import type { StockMovement, Voucher, VoucherLine } from "./ledger.ts";
import type {
  CashCount,
  CashMovement,
  Cheque,
  ChequeEvent,
  Expense,
  InstalmentDue,
  InstalmentPlan,
  JournalEntry,
  JournalEntryLine,
  OpeningBalance,
  Payment,
  PaymentAllocation,
  Reversal,
} from "./money.ts";
import type { DocumentStatus, Optional } from "./rows.ts";
import type { StockAdjustment, StockAdjustmentLine, StockCount, StockCountLine, Transfer, TransferLine } from "./stock.ts";
import type {
  Purchase,
  PurchaseLine,
  PurchaseReturn,
  PurchaseReturnLine,
  PurchaseTender,
  Sale,
  SaleLine,
  SaleReturn,
  SaleReturnLine,
  SaleTender,
} from "./trade.ts";

export interface SaleDocument {
  table: "sales";
  header: Sale;
  lines: readonly SaleLine[];
  tenders: readonly SaleTender[];
}

export interface SaleReturnDocument {
  table: "sale_returns";
  header: SaleReturn;
  lines: readonly SaleReturnLine[];
}

export interface PurchaseDocument {
  table: "purchases";
  header: Purchase;
  lines: readonly PurchaseLine[];
  tenders: readonly PurchaseTender[];
}

export interface PurchaseReturnDocument {
  table: "purchase_returns";
  header: PurchaseReturn;
  lines: readonly PurchaseReturnLine[];
}

export interface PaymentDocument {
  table: "payments";
  header: Payment;
  allocations: readonly PaymentAllocation[];
}

export interface ExpenseDocument {
  table: "expenses";
  header: Expense;
}

export interface OpeningBalanceDocument {
  table: "opening_balances";
  header: OpeningBalance;
}

export interface JournalEntryDocument {
  table: "journal_entries";
  header: JournalEntry;
  lines: readonly JournalEntryLine[];
}

export interface ChequeEventDocument {
  table: "cheque_events";
  header: ChequeEvent;
  cheque: Cheque;
}

export interface InstalmentPlanDocument {
  table: "instalment_plans";
  header: InstalmentPlan;
  dues: readonly InstalmentDue[];
}

export interface CashCountDocument {
  table: "cash_counts";
  header: CashCount;
}

export interface CashMovementDocument {
  table: "cash_movements";
  header: CashMovement;
}

export interface StockAdjustmentDocument {
  table: "stock_adjustments";
  header: StockAdjustment;
  lines: readonly StockAdjustmentLine[];
}

export interface StockCountDocument {
  table: "stock_counts";
  header: StockCount;
  lines: readonly StockCountLine[];
}

export interface TransferDocument {
  table: "transfers";
  header: Transfer;
  lines: readonly TransferLine[];
}

export interface ReversalSource {
  table: string;
  id: string;
  status: DocumentStatus;
  reversalVoucherId?: Optional<string>;
  voucher: Voucher | null;
  voucherLines: readonly VoucherLine[];
  stockMovements: readonly StockMovement[];
}

export interface ReversalDocument {
  table: "reversals";
  header: Reversal;
  source: ReversalSource;
}

export type PostableDocument =
  | SaleDocument
  | SaleReturnDocument
  | PurchaseDocument
  | PurchaseReturnDocument
  | PaymentDocument
  | ExpenseDocument
  | OpeningBalanceDocument
  | JournalEntryDocument
  | ChequeEventDocument
  | InstalmentPlanDocument
  | CashCountDocument
  | CashMovementDocument
  | StockAdjustmentDocument
  | StockCountDocument
  | TransferDocument
  | ReversalDocument;

export type DocumentType = PostableDocument["table"];

export const DOCUMENT_TYPES = [
  "sales",
  "sale_returns",
  "purchases",
  "purchase_returns",
  "payments",
  "expenses",
  "journal_entries",
  "opening_balances",
  "stock_adjustments",
  "stock_counts",
  "transfers",
  "cheque_events",
  "instalment_plans",
  "cash_counts",
  "cash_movements",
  "reversals",
] as const satisfies readonly DocumentType[];

export interface PostingResult {
  voucher: Voucher | null;
  voucherLines: VoucherLine[];
  stockMovements: StockMovement[];
}
