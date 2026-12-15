import type { PostingResult, PurchaseDocument, PurchaseReturnDocument } from "../types/documents.ts";
import type { PostingContext } from "./context.ts";
import { lineCosts, lineDiscounts } from "./lineCosts.ts";
import { buildMovements } from "./movements.ts";
import { accountOf, methodOf, movementSource, tenderAccount, totalOf, voucherSpec } from "./spec.ts";
import { creditDueDate } from "./terms.ts";
import { buildVoucher, credit, debit } from "./voucher.ts";

export const postPurchase = ({ header, lines, tenders }: PurchaseDocument, context: PostingContext): PostingResult => {
  const account = accountOf(context);
  const billDetail = header.supplierBillNumber ? `bill ${header.supplierBillNumber}` : null;
  const built = buildVoucher(voucherSpec("purchases", header, "purchase", context, billDetail), [
    debit(account("inventory"), header.subtotal - header.discountAmount + header.freightAmount),
    debit(account("sales_tax_payable"), header.taxAmount),
    ...tenders.map((tender) => credit(tenderAccount(context, tender, "out"), tender.amount)),
    credit(account("payables"), header.total - totalOf(tenders), { partyId: header.partyId, dueDate: creditDueDate(header) }),
  ]);
  const costs = lineCosts(lines, header.discountAmount - lineDiscounts(lines), header.freightAmount);
  const stockMovements = buildMovements(
    movementSource("purchases", header),
    lines.map((line, index) => ({
      itemId: line.itemId,
      locationId: header.locationId,
      quantity: line.baseQuantity,
      unitCost: costs[index]?.unitCost ?? 0,
      reason: "purchase",
      lineId: line.id,
    })),
  );
  return { ...built, stockMovements };
};

export const postPurchaseReturn = ({ header, lines }: PurchaseReturnDocument, context: PostingContext): PostingResult => {
  const account = accountOf(context);
  const noteDetail = header.supplierNoteNumber ? `note ${header.supplierNoteNumber}` : null;
  const built = buildVoucher(voucherSpec("purchase_returns", header, "purchase_return", context, noteDetail), [
    debit(methodOf(context)(header.refundMethodId), header.refundAmount),
    debit(account("payables"), header.total - header.refundAmount, { partyId: header.partyId }),
    credit(account("inventory"), header.subtotal - header.discountAmount),
    credit(account("sales_tax_payable"), header.taxAmount),
  ]);
  const costs = lineCosts(lines, header.discountAmount - lineDiscounts(lines), 0);
  const stockMovements = buildMovements(
    movementSource("purchase_returns", header),
    lines.map((line, index) => ({
      itemId: line.itemId,
      locationId: header.locationId,
      quantity: -line.baseQuantity,
      unitCost: costs[index]?.unitCost ?? 0,
      reason: "purchase_return",
      lineId: line.id,
    })),
  );
  return { ...built, stockMovements };
};
