import type { PurchaseDocument, PurchaseReturnDocument, SaleDocument, SaleReturnDocument } from "../types/documents.ts";
import { atLeastZero, belongsTo, check, optionalDate, optionalDays, requiredText } from "./checks.ts";
import { refundProblems, tenderProblems, tradeProblems } from "./trade.ts";

export const saleProblems = ({ header, lines, tenders }: SaleDocument): string[] => {
  const paymentProblems = tenderProblems(tenders, header.total, header.paidAmount);
  return [
    ...requiredText("location", header.locationId),
    ...tradeProblems(header, lines, (line) => line.unitPrice),
    ...lines.flatMap((line, index) => atLeastZero(`line ${index + 1} unit cost`, line.unitCost)),
    ...belongsTo("line", lines, (row) => row.saleId, header.id),
    ...belongsTo("tender", tenders, (row) => row.saleId, header.id),
    ...paymentProblems,
    ...(paymentProblems.length === 0 && !header.partyId ? check(header.paidAmount === header.total, "a sale without a party must be paid in full") : []),
    ...optionalDate("due date", header.dueDate),
    ...optionalDays("terms", header.termsDays),
  ];
};

export const saleReturnProblems = ({ header, lines }: SaleReturnDocument): string[] => {
  const refund = refundProblems(header.refundAmount, header.total, header.refundMethodId);
  return [
    ...requiredText("location", header.locationId),
    ...tradeProblems(header, lines, (line) => line.unitPrice),
    ...lines.flatMap((line, index) => atLeastZero(`line ${index + 1} unit cost`, line.unitCost)),
    ...belongsTo("line", lines, (row) => row.returnId, header.id),
    ...refund,
    ...(refund.length === 0 && !header.partyId ? check(header.refundAmount === header.total, "a return without a party must be refunded in full") : []),
  ];
};

export const purchaseProblems = ({ header, lines, tenders }: PurchaseDocument): string[] => [
  ...requiredText("supplier", header.partyId),
  ...requiredText("location", header.locationId),
  ...atLeastZero("freight", header.freightAmount),
  ...tradeProblems(header, lines, (line) => line.unitCost, header.freightAmount),
  ...belongsTo("line", lines, (row) => row.purchaseId, header.id),
  ...belongsTo("tender", tenders, (row) => row.purchaseId, header.id),
  ...tenderProblems(tenders, header.total, header.paidAmount),
  ...optionalDate("due date", header.dueDate),
  ...optionalDate("supplier bill date", header.supplierBillDate),
  ...optionalDays("terms", header.termsDays),
];

export const purchaseReturnProblems = ({ header, lines }: PurchaseReturnDocument): string[] => [
  ...requiredText("supplier", header.partyId),
  ...requiredText("location", header.locationId),
  ...tradeProblems(header, lines, (line) => line.unitCost),
  ...belongsTo("line", lines, (row) => row.returnId, header.id),
  ...refundProblems(header.refundAmount, header.total, header.refundMethodId),
];
