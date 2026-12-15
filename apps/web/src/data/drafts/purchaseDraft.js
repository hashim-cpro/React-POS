import { purchaseDraftLoaded } from "../../features/purchases/purchasesSlice";
import { runCommand } from "../commands";
import { deviceId } from "../device";
import { toPaisa, toRupees } from "../money";
import { defineReadModel } from "../readModels";
import { reconcileRows, removeRow, upsertRow } from "../records";

const SAVE_DELAY_MS = 600;

const draftId = () => `${deviceId()}_draft`;

const nullable = (value, convert) => (value === "" || value === null || value === undefined ? null : convert(value));

defineReadModel({
  name: "purchase draft",
  tables: ["purchase_drafts", "purchase_draft_lines"],
  loaded: purchaseDraftLoaded,
  async load(engine) {
    const draft = await engine.get("purchase_drafts", draftId());
    if (!draft || draft.deletedAt) return null;
    const lines = await engine.rows("purchase_draft_lines", { where: { draftId: draft.id }, orderBy: [["position", "asc"]] });
    return {
      supplier: draft.supplierName ?? "",
      invoiceNo: draft.supplierBillNumber ?? "",
      date: draft.date ?? "",
      freight: draft.freightAmount === null ? "" : String(toRupees(draft.freightAmount)),
      payment: draft.paymentTerm,
      paid: draft.paidAmount === null ? "" : String(toRupees(draft.paidAmount)),
      updatedAt: draft.updatedAt,
      lines: lines.map((line) => ({
        id: line.lineKey,
        productId: line.itemId,
        name: line.name,
        quantity: line.quantity ?? "",
        cost: nullable(line.unitCost, toRupees) ?? "",
        sellPrice: nullable(line.salePrice, toRupees) ?? "",
        lastCost: nullable(line.lastCost, toRupees),
        isNew: line.isNew,
      })),
    };
  },
});

const persist = async (engine, draft) => {
  const id = draftId();
  if (!draft) return removeRow(engine, "purchase_drafts", id);
  await upsertRow(engine, "purchase_drafts", {
    id,
    supplierName: draft.supplier || null,
    supplierBillNumber: draft.invoiceNo || null,
    date: draft.date ? draft.date.slice(0, 10) : null,
    freightAmount: nullable(draft.freight, toPaisa),
    paymentTerm: draft.payment ?? "paid",
    paidAmount: nullable(draft.paid, toPaisa),
  });
  const existing = await engine.rows("purchase_draft_lines", { where: { draftId: id } });
  const desired = draft.lines.map((line, position) => ({
    draftId: id,
    lineKey: String(line.id),
    itemId: line.productId ?? null,
    name: line.name ?? "",
    quantity: nullable(line.quantity, (value) => Math.round(Number(value) || 0)),
    unitCost: nullable(line.cost, toPaisa),
    salePrice: nullable(line.sellPrice, toPaisa),
    lastCost: nullable(line.lastCost, toPaisa),
    isNew: Boolean(line.isNew),
    position,
  }));
  return reconcileRows(engine, "purchase_draft_lines", existing, desired, (row) => row.lineKey);
};

let timer;

export const keepPurchaseDraft = (store) => {
  let previous = store.getState().purchases.draft;
  return store.subscribe(() => {
    const draft = store.getState().purchases.draft;
    if (draft === previous) return;
    previous = draft;
    clearTimeout(timer);
    timer = setTimeout(() => runCommand((engine) => persist(engine, store.getState().purchases.draft)), SAVE_DELAY_MS);
  });
};
