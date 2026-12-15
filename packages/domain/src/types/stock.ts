import type { DocumentHeader, RecordRow } from "./rows.ts";

export const ADJUSTMENT_REASONS = ["opening", "received", "correction", "damaged", "expired", "customer_return", "supplier_return", "loss", "found", "other"] as const;

export type AdjustmentReason = (typeof ADJUSTMENT_REASONS)[number];

export interface StockAdjustment extends DocumentHeader {
  locationId: string;
  reason: AdjustmentReason;
}

export interface StockAdjustmentLine extends RecordRow {
  adjustmentId: string;
  itemId: string;
  quantity: number;
  unitCost: number;
}

export interface StockCount extends DocumentHeader {
  locationId: string;
}

export interface StockCountLine extends RecordRow {
  countId: string;
  itemId: string;
  expectedQuantity: number;
  countedQuantity: number;
  unitCost: number;
}

export interface Transfer extends DocumentHeader {
  fromLocationId: string;
  toLocationId: string;
}

export interface TransferLine extends RecordRow {
  transferId: string;
  itemId: string;
  quantity: number;
  unitCost: number;
}
