import { nextDocumentNumber, post, reverse } from "@orderup/books";
import { addDays } from "@orderup/domain";
import { createId } from "@orderup/sync";
import { SHOP_LOCATION_ID } from "@orderup/backend/seed/system";
import { normalizeLines } from "../../features/purchases/purchaseBill";
import { actor, runCommand } from "../commands";
import { toPaisa, today } from "../money";
import { methodIdFor } from "../sales/methods";

const supplierFor = async (engine, name) => {
  const wanted = name.trim();
  const existing = (await engine.rows("parties")).find((party) => party.name.toLowerCase() === wanted.toLowerCase());
  if (existing) {
    if (!existing.isSupplier) await engine.update("parties", existing.id, { isSupplier: true });
    return existing;
  }
  return engine.insert("parties", { name: wanted || "Unknown supplier", isCustomer: false, isSupplier: true });
};

const receiveItems = async (engine, lines) =>
  Promise.all(
    lines.map(async (line) => {
      const item = line.productId ? await engine.get("items", line.productId) : null;
      const prices = { purchasePrice: toPaisa(line.cost), salePrice: toPaisa(line.sellPrice) };
      if (!item) {
        const created = await engine.insert("items", { name: line.name, ...prices });
        return { ...line, productId: created.id, previous: null };
      }
      const previous = { purchasePrice: item.purchasePrice, salePrice: item.salePrice };
      if (previous.purchasePrice !== prices.purchasePrice || (line.sellPrice && previous.salePrice !== prices.salePrice)) {
        await engine.update("items", item.id, line.sellPrice ? prices : { purchasePrice: prices.purchasePrice });
      }
      return { ...line, productId: item.id, previous };
    })
  );

const paidAmountOf = (draft, total) => {
  if (draft.payment === "paid") return total;
  if (draft.payment === "part") return Math.min(total, toPaisa(draft.paid));
  return 0;
};

const purchaseDocument = ({ id, number, draft, supplier, lines }) => {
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

const received = new Map();

export const saveBill = ({ updatedAt, ...draft }) => (dispatch, getState) => {
  const id = createId();
  const who = actor(getState());
  const lines = normalizeLines(draft.lines);
  runCommand(async (engine) => {
    const supplier = await supplierFor(engine, draft.supplier);
    const receivedLines = await receiveItems(engine, lines);
    received.set(id, receivedLines);
    const number = await nextDocumentNumber(engine, who.deviceId, "purchases");
    await post(engine, purchaseDocument({ id, number, draft, supplier, lines: receivedLines }), who.postedBy);
  });
  return { ...draft, id, lines, total: lines.reduce((sum, line) => sum + line.quantity * line.cost, 0) + (Number(draft.freight) || 0) };
};

export const undoBill = (bill) => (dispatch, getState) => {
  const who = actor(getState());
  return runCommand(async (engine) => {
    await reverse(engine, { table: "purchases", id: bill.id, reason: "Undone", date: today(), ...who });
    for (const line of received.get(bill.id) ?? []) if (line.previous) await engine.update("items", line.productId, line.previous);
    received.delete(bill.id);
  });
};
