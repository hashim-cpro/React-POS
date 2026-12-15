export type Optional<T> = T | null;

export interface Row {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: Optional<string>;
  deviceId?: Optional<string>;
}

export interface RecordRow extends Row {
  deletedAt?: Optional<string>;
}

export const DOCUMENT_STATUSES = ["draft", "held", "posted", "reversed", "rejected"] as const;

export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export interface DocumentHeader extends RecordRow {
  number: string;
  date: string;
  status: DocumentStatus;
  branchId?: Optional<string>;
  voucherId?: Optional<string>;
  reversalVoucherId?: Optional<string>;
  note?: Optional<string>;
}

export interface TradeTotals {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
}

export interface ItemLine extends RecordRow {
  itemId: string;
  description?: Optional<string>;
  unitId?: Optional<string>;
  unitFactor: number;
  quantity: number;
  baseQuantity: number;
  discountAmount: number;
  taxRateId?: Optional<string>;
  taxAmount: number;
  lineTotal: number;
  position: number;
}

export interface Tender extends RecordRow {
  methodId: string;
  amount: number;
  chequeId?: Optional<string>;
  reference?: Optional<string>;
}
