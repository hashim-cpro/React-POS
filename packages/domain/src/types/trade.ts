import type { DocumentHeader, ItemLine, Optional, Tender, TradeTotals } from "./rows.ts";

export interface Sale extends DocumentHeader, TradeTotals {
  kind: "retail" | "wholesale";
  partyId?: Optional<string>;
  locationId: string;
  priceListId?: Optional<string>;
  salespersonId?: Optional<string>;
  paidAmount: number;
  termsDays?: Optional<number>;
  dueDate?: Optional<string>;
  overCreditLimit: boolean;
}

export interface SaleLine extends ItemLine {
  saleId: string;
  unitPrice: number;
  unitCost: number;
}

export interface SaleTender extends Tender {
  saleId: string;
}

export interface SaleReturn extends DocumentHeader, TradeTotals {
  saleId?: Optional<string>;
  partyId?: Optional<string>;
  locationId: string;
  refundAmount: number;
  refundMethodId?: Optional<string>;
  reason?: Optional<string>;
}

export interface SaleReturnLine extends ItemLine {
  returnId: string;
  saleLineId?: Optional<string>;
  unitPrice: number;
  unitCost: number;
}

export interface Purchase extends DocumentHeader, TradeTotals {
  partyId: string;
  supplierBillNumber?: Optional<string>;
  supplierBillDate?: Optional<string>;
  locationId: string;
  freightAmount: number;
  paidAmount: number;
  termsDays?: Optional<number>;
  dueDate?: Optional<string>;
}

export interface PurchaseLine extends ItemLine {
  purchaseId: string;
  unitCost: number;
}

export interface PurchaseTender extends Tender {
  purchaseId: string;
}

export interface PurchaseReturn extends DocumentHeader, TradeTotals {
  purchaseId?: Optional<string>;
  partyId: string;
  supplierNoteNumber?: Optional<string>;
  locationId: string;
  refundAmount: number;
  refundMethodId?: Optional<string>;
  reason?: Optional<string>;
}

export interface PurchaseReturnLine extends ItemLine {
  returnId: string;
  purchaseLineId?: Optional<string>;
  unitCost: number;
}
