import { enqueue } from "./outbox";
import { toRowData } from "./rowCodec";
import { findTableRecord } from "./syncedTables";

const created = (tableId, idOf = (action) => action.payload.id) => (action, state) => {
  const record = findTableRecord(state, tableId, idOf(action));
  return record && { kind: "create", tableId, id: record.id, data: toRowData(tableId, record) };
};

const updated = (tableId) => (action, state) => {
  const record = findTableRecord(state, tableId, action.payload.id);
  return record && { kind: "update", tableId, id: record.id, data: toRowData(tableId, record, { update: true }) };
};

const deleted = (tableId) => (action) => ({ kind: "delete", tableId, id: action.payload });

const gateway = (action, input) => (dispatched) => ({ kind: "gateway", action, input: input(dispatched.payload) });

const recordOps = (slice, tableId) => ({
  [`${slice}/added`]: created(tableId),
  [`${slice}/restored`]: created(tableId),
  [`${slice}/updated`]: updated(tableId),
  [`${slice}/removed`]: deleted(tableId),
});

const rowOps = {
  ...recordOps("inventory", "products"),
  ...recordOps("sales", "sales"),
  ...recordOps("purchases", "purchases"),
  ...recordOps("expenses", "expenses"),
  "inventory/stockMoved": created("stock_moves"),
  "inventory/stockMoveUndone": deleted("stock_moves"),
  "sales/billRecorded": created("sales"),
  "sales/saleHeld": created("drafts"),
  "sales/heldRestored": created("drafts"),
  "sales/heldRemoved": deleted("drafts"),
  "sales/partyAdded": created("parties"),
  "sales/billPaid": gateway("recordPayment", ({ id, amount }) => ({ saleId: id, amount, method: "cash" })),
  "sales/paymentReversed": gateway("reversePayment", (id) => ({ saleId: id })),
};

export const rowSync = (store) => (next) => (action) => {
  const result = next(action);
  const toOp = rowOps[action.type];
  if (toOp && store.getState().stores.currentId) {
    const op = toOp(action, store.getState());
    if (op) enqueue(op);
  }
  return result;
};
