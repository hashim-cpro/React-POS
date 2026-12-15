import { PostingError } from "../errors.ts";
import type { PostingResult, SaleDocument, SaleReturnDocument } from "../types/documents.ts";
import type { PostingContext } from "./context.ts";
import { costOfLines } from "./lineCosts.ts";
import { buildMovements } from "./movements.ts";
import { accountOf, methodOf, movementSource, tenderAccount, totalOf, voucherSpec } from "./spec.ts";
import { creditDueDate } from "./terms.ts";
import { buildVoucher, credit, debit } from "./voucher.ts";

export const postSale = ({ header, lines, tenders }: SaleDocument, context: PostingContext): PostingResult => {
  const account = accountOf(context);
  const onCredit = header.total - totalOf(tenders);
  if (onCredit !== 0 && !header.partyId) throw new PostingError("A sale without a party must be paid in full");
  const cost = costOfLines(lines);
  const built = buildVoucher(voucherSpec("sales", header, "sale", context), [
    ...tenders.map((tender) => debit(tenderAccount(context, tender, "in"), tender.amount)),
    debit(account("receivables"), onCredit, { partyId: header.partyId ?? null, dueDate: creditDueDate(header) }),
    debit(account("discount_allowed"), header.discountAmount),
    credit(account("sales"), header.subtotal),
    credit(account("sales_tax_payable"), header.taxAmount),
    debit(account("cost_of_goods_sold"), cost),
    credit(account("inventory"), cost),
  ]);
  const stockMovements = buildMovements(
    movementSource("sales", header),
    lines.map((line) => ({ itemId: line.itemId, locationId: header.locationId, quantity: -line.baseQuantity, unitCost: line.unitCost, reason: "sale", lineId: line.id })),
  );
  return { ...built, stockMovements };
};

export const postSaleReturn = ({ header, lines }: SaleReturnDocument, context: PostingContext): PostingResult => {
  const account = accountOf(context);
  const onAccount = header.total - header.refundAmount;
  if (onAccount !== 0 && !header.partyId) throw new PostingError("A return without a party must be refunded in full");
  const cost = costOfLines(lines);
  const built = buildVoucher(voucherSpec("sale_returns", header, "sale_return", context), [
    debit(account("sales"), header.subtotal),
    credit(account("discount_allowed"), header.discountAmount),
    debit(account("sales_tax_payable"), header.taxAmount),
    credit(methodOf(context)(header.refundMethodId), header.refundAmount),
    credit(account("receivables"), onAccount, { partyId: header.partyId ?? null }),
    debit(account("inventory"), cost),
    credit(account("cost_of_goods_sold"), cost),
  ]);
  const stockMovements = buildMovements(
    movementSource("sale_returns", header),
    lines.map((line) => ({ itemId: line.itemId, locationId: header.locationId, quantity: line.baseQuantity, unitCost: line.unitCost, reason: "sale_return", lineId: line.id })),
  );
  return { ...built, stockMovements };
};
