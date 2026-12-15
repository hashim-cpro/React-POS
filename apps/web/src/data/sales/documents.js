import { addDays, creditCheck } from "@orderup/domain";
import { SHOP_LOCATION_ID } from "@orderup/backend/seed/system";
import { toPaisa } from "../money";
import { isTender, methodIdFor } from "./methods";

const linesFor = (documentId, parentColumn, cartLines, costs) =>
  cartLines.map((line, position) => {
    const quantity = Math.abs(Math.round(line.quantity));
    const unitPrice = toPaisa(line.unitPrice ?? line.piecePrice);
    const discountAmount = Math.abs(toPaisa(line.discountAmount ?? 0));
    return {
      id: `${documentId}_${position + 1}`,
      [parentColumn]: documentId,
      itemId: line.id,
      description: line.name,
      unitFactor: 1,
      quantity,
      baseQuantity: quantity,
      unitPrice,
      discountAmount,
      taxAmount: 0,
      lineTotal: unitPrice * quantity - discountAmount,
      position: position + 1,
      unitCost: costs.get(line.id) ?? toPaisa(line.purchaseRate),
    };
  });

const fitTenders = (tenders, total) => {
  let left = total;
  return tenders
    .map((tender) => {
      const amount = Math.min(tender.amount, left);
      left -= amount;
      return { ...tender, amount };
    })
    .filter((tender) => tender.amount > 0);
};

export const buildSaleDocument = ({ id, number, date, cart, summary, customer, payments, costs }) => {
  const lines = linesFor(id, "saleId", summary.lines, costs);
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const lineDiscounts = lines.reduce((sum, line) => sum + line.discountAmount, 0);
  const discountAmount = lineDiscounts + toPaisa(summary.billDiscount + summary.partyDiscount);
  const total = subtotal - discountAmount;
  const swap = cart.credit ? [{ methodId: methodIdFor("swap"), amount: toPaisa(cart.credit.amount), reference: String(cart.credit.number) }] : [];
  const paid = payments.filter(isTender).map((payment) => ({ methodId: methodIdFor(payment.method), amount: toPaisa(payment.amount), reference: null }));
  const tenders = fitTenders([...swap, ...paid], total).map((tender, position) => ({ id: `${id}_t${position + 1}`, saleId: id, chequeId: null, ...tender }));
  const paidAmount = tenders.reduce((sum, tender) => sum + tender.amount, 0);
  const due = total - paidAmount;
  const check = customer ? creditCheck(toPaisa(customer.balance), due, customer.creditLimit === null ? null : toPaisa(customer.creditLimit)) : null;
  return {
    table: "sales",
    header: {
      id,
      number,
      date,
      status: "draft",
      kind: cart.billType,
      partyId: customer?.id ?? null,
      locationId: SHOP_LOCATION_ID,
      subtotal,
      discountAmount,
      taxAmount: 0,
      total,
      paidAmount,
      termsDays: due > 0 ? cart.termsDays : null,
      dueDate: due > 0 ? addDays(date, cart.termsDays ?? 0) : null,
      overCreditLimit: check?.status === "over_limit",
    },
    lines,
    tenders,
  };
};

export const buildReturnDocument = ({ id, number, date, sale, lines, method, costs }) => {
  const returnLines = linesFor(id, "returnId", lines, costs).map((line, position) => ({ ...line, saleLineId: lines[position].lineId ?? null }));
  const total = returnLines.reduce((sum, line) => sum + line.lineTotal, 0);
  const onAccount = method === "credit" && sale?.partyId;
  return {
    table: "sale_returns",
    header: {
      id,
      number,
      date,
      status: "draft",
      saleId: sale?.id ?? null,
      partyId: sale?.partyId ?? null,
      locationId: SHOP_LOCATION_ID,
      subtotal: returnLines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
      discountAmount: returnLines.reduce((sum, line) => sum + line.discountAmount, 0),
      taxAmount: 0,
      total,
      refundAmount: onAccount ? 0 : total,
      refundMethodId: onAccount ? null : methodIdFor(method),
    },
    lines: returnLines,
  };
};
