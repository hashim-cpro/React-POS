import { addDays } from "@orderup/domain";
import { SHOP_LOCATION_ID } from "@orderup/backend/seed/system";
import { toPaisa, today } from "../money";
import { methodIdFor } from "../sales/methods";

const paidAmountOf = (draft, total) => {
  if (draft.payment === "paid") return total;
  if (draft.payment === "part") return Math.min(total, toPaisa(draft.paid));
  return 0;
};

export const purchaseDocument = ({ id, number, draft, supplier, lines }) => {
  const date = (draft.date || today()).slice(0, 10);
  const documentLines = lines.map((line, position) => {
    const unitCost = toPaisa(line.cost);
    const quantity = Math.round(line.quantity);
    return { id: `${id}_${position + 1}`, purchaseId: id, itemId: line.productId, description: line.name, unitFactor: 1, quantity, baseQuantity: quantity, unitCost, discountAmount: 0, taxAmount: 0, lineTotal: unitCost * quantity, position: position + 1 };
  });
  const subtotal = documentLines.reduce((sum, line) => sum + line.lineTotal, 0);
  const freightAmount = toPaisa(draft.freight);
  const total = subtotal + freightAmount;
  const paidAmount = paidAmountOf(draft, total);
  const termsDays = supplier.termsDays ?? 0;
  return {
    table: "purchases",
    header: {
      id,
      number,
      date,
      status: "draft",
      partyId: supplier.id,
      supplierBillNumber: draft.invoiceNo || null,
      locationId: SHOP_LOCATION_ID,
      subtotal,
      discountAmount: 0,
      taxAmount: 0,
      total,
      freightAmount,
      paidAmount,
      termsDays,
      dueDate: paidAmount < total ? addDays(date, termsDays) : null,
    },
    lines: documentLines,
    tenders: paidAmount ? [{ id: `${id}_t1`, purchaseId: id, methodId: methodIdFor("cash"), amount: paidAmount, chequeId: null, reference: null }] : [],
  };
};
