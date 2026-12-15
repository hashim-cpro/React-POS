import { toRupees } from "../money";
import { legacyMethodOf } from "./methods";

const lineToLegacy = (line, names, sign) => ({
  id: line.itemId,
  lineId: line.id,
  name: line.description || names.get(line.itemId) || "",
  quantity: sign * line.quantity,
  unitPrice: toRupees(line.unitPrice),
  piecePrice: toRupees(line.unitPrice),
  gross: sign * toRupees(line.unitPrice * line.quantity),
  discountAmount: sign * toRupees(line.discountAmount),
  lineTotal: sign * toRupees(line.lineTotal),
  purchaseRate: toRupees(line.unitCost),
});

const creditOf = (tenders) => {
  const swap = tenders.find((tender) => legacyMethodOf(tender.methodId) === "swap");
  return swap ? { amount: toRupees(swap.amount), number: swap.reference ?? "" } : null;
};

export const saleToLegacy = ({ sale, lines, tenders, collected, partyName, names }) => {
  const credit = creditOf(tenders);
  const paid = tenders.filter((tender) => legacyMethodOf(tender.methodId) !== "swap");
  const total = toRupees(sale.total) - (credit?.amount ?? 0);
  const due = toRupees(sale.total - sale.paidAmount - collected.reduce((sum, payment) => sum + payment.amount, 0));
  return {
    id: sale.id,
    number: sale.number,
    date: sale.createdAt,
    type: "sale",
    billType: sale.kind,
    partyId: sale.partyId ?? null,
    partyName: partyName ?? null,
    items: lines.map((line) => lineToLegacy(line, names, 1)),
    subtotal: toRupees(sale.subtotal),
    discount: toRupees(sale.discountAmount),
    credit,
    total,
    payments: [
      ...paid.map((tender) => ({ method: legacyMethodOf(tender.methodId), amount: toRupees(tender.amount) })),
      ...collected.map((payment) => ({ id: payment.id, method: legacyMethodOf(payment.methodId), amount: toRupees(payment.amount), date: payment.createdAt })),
    ],
    due: Math.max(0, due),
    dueDate: sale.dueDate ?? null,
  };
};

export const returnToLegacy = ({ saleReturn, lines, original, partyName, names }) => {
  const total = -toRupees(saleReturn.total);
  return {
    id: saleReturn.id,
    number: saleReturn.number,
    date: saleReturn.createdAt,
    type: "return",
    returnOf: saleReturn.saleId ?? null,
    returnOfNumber: original?.number ?? null,
    billType: original?.kind ?? "retail",
    partyId: saleReturn.partyId ?? null,
    partyName: partyName ?? null,
    items: lines.map((line) => lineToLegacy(line, names, -1)),
    subtotal: -toRupees(saleReturn.subtotal),
    discount: 0,
    credit: null,
    total,
    payments: [{ method: saleReturn.refundAmount ? legacyMethodOf(saleReturn.refundMethodId) : "credit", amount: total }],
    due: 0,
    dueDate: null,
  };
};
