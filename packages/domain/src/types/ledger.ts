import type { AccountKind, SystemAccountKey } from "../accounts/systemAccounts.ts";
import type { PaymentMethodKind } from "../accounts/paymentMethods.ts";
import type { Optional, RecordRow, Row } from "./rows.ts";

export const VOUCHER_KINDS = [
  "sale",
  "sale_return",
  "purchase",
  "purchase_return",
  "payment_received",
  "payment_made",
  "expense",
  "opening_balance",
  "journal",
  "cheque",
  "instalment",
  "stock",
  "cash",
  "reversal",
] as const;

export type VoucherKind = (typeof VOUCHER_KINDS)[number];

export interface Account extends RecordRow {
  code: string;
  name: string;
  nameUrdu?: Optional<string>;
  kind: AccountKind;
  systemKey?: Optional<SystemAccountKey | string>;
  parentId?: Optional<string>;
  active: boolean;
}

export interface PaymentMethod extends RecordRow {
  name: string;
  kind: PaymentMethodKind;
  accountId: string;
  position: number;
  active: boolean;
}

export interface Voucher extends Row {
  number: string;
  date: string;
  kind: VoucherKind;
  sourceTable: string;
  sourceId: string;
  branchId?: Optional<string>;
  narration?: Optional<string>;
  reversesVoucherId?: Optional<string>;
  postedBy?: Optional<string>;
}

export interface VoucherLine extends Row {
  voucherId: string;
  accountId: string;
  partyId?: Optional<string>;
  debit: number;
  credit: number;
  date: string;
  reference?: Optional<string>;
  dueDate?: Optional<string>;
  position: number;
}

export const MOVEMENT_REASONS = ["sale", "sale_return", "purchase", "purchase_return", "adjustment", "count", "transfer_in", "transfer_out", "opening"] as const;

export type MovementReason = (typeof MOVEMENT_REASONS)[number];

export interface StockMovement extends Row {
  itemId: string;
  locationId: string;
  quantity: number;
  unitCost: number;
  reason: MovementReason;
  sourceTable: string;
  sourceId: string;
  lineId?: Optional<string>;
  date: string;
}
