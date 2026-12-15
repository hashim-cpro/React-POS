import { toRupees } from "../money";

const paymentTerm = (paid, total) => {
  if (paid >= total) return "paid";
  return paid > 0 ? "part" : "credit";
};

export const purchaseToLegacy = ({ purchase, lines, collected, supplier, names }) => {
  const paid = purchase.paidAmount + collected;
  return {
    id: purchase.id,
    number: purchase.number,
    supplier: supplier ?? "",
    partyId: purchase.partyId,
    invoiceNo: purchase.supplierBillNumber ?? "",
    date: purchase.date,
    dueDate: purchase.dueDate ?? null,
    freight: toRupees(purchase.freightAmount),
    paid: toRupees(paid),
    payment: paymentTerm(paid, purchase.total),
    total: toRupees(purchase.total),
    lines: lines.map((line) => ({
      id: line.id,
      productId: line.itemId,
      name: line.description || names.get(line.itemId) || "",
      quantity: line.quantity,
      cost: toRupees(line.unitCost),
    })),
  };
};
