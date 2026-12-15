import type { ItemLine, Tender, TradeTotals } from "../types/rows.ts";
import { atLeastZero, check, moreThanZero, nonEmpty, positiveQuantity, requiredText, wholePaisa } from "./checks.ts";

const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

const grossOf = (line: ItemLine): number => line.lineTotal - line.taxAmount + line.discountAmount;

const itemLineProblems = (line: ItemLine, index: number, unitAmount: number): string[] => {
  const label = `line ${index + 1}`;
  const quantityProblems = [
    ...positiveQuantity(`${label} quantity`, line.quantity),
    ...positiveQuantity(`${label} base quantity`, line.baseQuantity),
    ...check(Number.isSafeInteger(line.unitFactor) && line.unitFactor > 0, `${label} unit factor must be a positive whole number`),
  ];
  return [
    ...requiredText(`${label} item`, line.itemId),
    ...quantityProblems,
    ...(quantityProblems.length === 0
      ? check(line.quantity * line.unitFactor === line.baseQuantity, `${label} base quantity must equal quantity times unit factor`)
      : []),
    ...atLeastZero(`${label} unit amount`, unitAmount),
    ...atLeastZero(`${label} discount`, line.discountAmount),
    ...atLeastZero(`${label} tax`, line.taxAmount),
    ...atLeastZero(`${label} total`, line.lineTotal),
    ...check(grossOf(line) >= line.discountAmount, `${label} discount is more than the line amount`),
  ];
};

export const tradeProblems = <L extends ItemLine>(header: TradeTotals, lines: readonly L[], unitAmountOf: (line: L) => number, extraCharges = 0): string[] => {
  const amountProblems = [
    ...atLeastZero("subtotal", header.subtotal),
    ...atLeastZero("discount", header.discountAmount),
    ...atLeastZero("tax", header.taxAmount),
    ...atLeastZero("total", header.total),
  ];
  const lineProblems = lines.flatMap((line, index) => itemLineProblems(line, index, unitAmountOf(line)));
  if (amountProblems.length > 0 || lineProblems.length > 0 || lines.length === 0) return [...nonEmpty("the document", lines), ...amountProblems, ...lineProblems];
  return [
    ...check(header.subtotal === sum(lines.map(grossOf)), `subtotal (${header.subtotal}) must equal the lines before discount and tax (${sum(lines.map(grossOf))})`),
    ...check(header.taxAmount === sum(lines.map((line) => line.taxAmount)), "tax must equal the tax of the lines"),
    ...check(header.discountAmount >= sum(lines.map((line) => line.discountAmount)), "discount cannot be less than the discounts on the lines"),
    ...check(header.discountAmount <= header.subtotal, "discount cannot be more than the subtotal"),
    ...check(
      header.total === header.subtotal - header.discountAmount + header.taxAmount + extraCharges,
      `total (${header.total}) must equal subtotal minus discount plus tax${extraCharges ? " plus freight" : ""}`,
    ),
  ];
};

export const tenderProblems = (tenders: readonly Tender[], total: number, paidAmount: number): string[] => {
  const amountProblems = tenders.flatMap((tender, index) => [...requiredText(`tender ${index + 1} method`, tender.methodId), ...moreThanZero(`tender ${index + 1} amount`, tender.amount)]);
  if (amountProblems.length > 0) return amountProblems;
  const tendered = sum(tenders.map((tender) => tender.amount));
  return [
    ...wholePaisa("paid amount", paidAmount),
    ...check(tendered <= total, `payments (${tendered}) cannot be more than the total (${total})`),
    ...check(paidAmount === tendered, `paid amount (${paidAmount}) must equal the payments (${tendered})`),
  ];
};

export const refundProblems = (refundAmount: number, total: number, refundMethodId: string | null | undefined): string[] => {
  const amountProblems = atLeastZero("refund", refundAmount);
  if (amountProblems.length > 0) return amountProblems;
  return [...check(refundAmount <= total, "refund cannot be more than the total"), ...(refundAmount > 0 ? requiredText("refund method", refundMethodId) : [])];
};
