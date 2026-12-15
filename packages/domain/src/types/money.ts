import type { DocumentHeader, Optional, RecordRow, Row } from "./rows.ts";

export const ALLOCATION_TARGETS = ["sales", "purchases", "sale_returns", "purchase_returns", "instalment_dues", "opening_balances", "expenses"] as const;

export type AllocationTargetTable = (typeof ALLOCATION_TARGETS)[number];

export interface Payment extends DocumentHeader {
  direction: "received" | "made";
  partyId: string;
  methodId: string;
  amount: number;
  chequeId?: Optional<string>;
  reference?: Optional<string>;
}

export interface PaymentAllocation extends RecordRow {
  paymentId: string;
  targetTable: AllocationTargetTable;
  targetId: string;
  amount: number;
}

export interface Expense extends DocumentHeader {
  categoryId: string;
  amount: number;
  taxAmount: number;
  methodId?: Optional<string>;
  partyId?: Optional<string>;
  reference?: Optional<string>;
  dueDate?: Optional<string>;
  repeats?: "none" | "weekly" | "monthly" | "yearly";
}

export interface OpeningBalance extends DocumentHeader {
  partyId: string;
  side: "receivable" | "payable";
  amount: number;
  dueDate?: Optional<string>;
}

export const JOURNAL_KINDS = ["general", "write_off", "correction", "owner_drawing", "capital"] as const;

export interface JournalEntry extends DocumentHeader {
  kind: (typeof JOURNAL_KINDS)[number];
}

export interface JournalEntryLine extends RecordRow {
  entryId: string;
  accountId: string;
  partyId?: Optional<string>;
  debit: number;
  credit: number;
  memo?: Optional<string>;
}

export const CHEQUE_STATUSES = ["in_hand", "deposited", "cleared", "bounced", "returned", "cancelled"] as const;

export interface Cheque extends RecordRow {
  direction: "received" | "issued";
  partyId: string;
  bankName: string;
  chequeNumber: string;
  chequeDate: string;
  amount: number;
  status: (typeof CHEQUE_STATUSES)[number];
  depositAccountId?: Optional<string>;
}

export const CHEQUE_EVENTS = ["deposited", "cleared", "bounced", "returned", "cancelled"] as const;

export type ChequeEventKind = (typeof CHEQUE_EVENTS)[number];

export interface ChequeEvent extends DocumentHeader {
  chequeId: string;
  event: ChequeEventKind;
  accountId?: Optional<string>;
  chargeAmount: number;
}

export interface InstalmentPlan extends DocumentHeader {
  partyId: string;
  saleId?: Optional<string>;
  cashPrice: number;
  markupAmount: number;
  downPayment: number;
  totalAmount: number;
  instalmentCount: number;
  frequency: "weekly" | "fortnightly" | "monthly";
  firstDueDate: string;
  guarantorName?: Optional<string>;
  guarantorPhone?: Optional<string>;
  guarantorCnic?: Optional<string>;
}

export interface InstalmentDue extends RecordRow {
  planId: string;
  sequence: number;
  dueDate: string;
  amount: number;
}

export interface CashCount extends DocumentHeader {
  sessionId: string;
  expectedAmount: number;
  countedAmount: number;
  differenceAmount: number;
}

export interface CashMovement extends DocumentHeader {
  sessionId?: Optional<string>;
  direction: "in" | "out";
  amount: number;
  accountId: string;
}

export interface Reversal extends DocumentHeader {
  sourceTable: string;
  sourceId: string;
  reason?: Optional<string>;
}

export interface Party extends RecordRow {
  name: string;
  nameUrdu?: Optional<string>;
  isCustomer: boolean;
  isSupplier: boolean;
  creditLimit?: Optional<number>;
  termsDays?: Optional<number>;
  discountBasisPoints?: Optional<number>;
}

export interface StatementCheck extends RecordRow {
  partyId: string;
  periodFrom: string;
  periodTo: string;
  claimedBalance: number;
  ourBalance: number;
  differenceAmount: number;
  status: "open" | "resolved";
  checkedBy?: Optional<string>;
  note?: Optional<string>;
}

export const STATEMENT_MARKS = ["matched", "missing_theirs", "missing_ours", "amount_differs"] as const;

export type StatementMark = (typeof STATEMENT_MARKS)[number];

export interface StatementCheckLine extends Row {
  checkId: string;
  sourceTable?: Optional<string>;
  sourceId?: Optional<string>;
  reference?: Optional<string>;
  ourAmount?: Optional<number>;
  theirAmount?: Optional<number>;
  mark: StatementMark;
  note?: Optional<string>;
}
