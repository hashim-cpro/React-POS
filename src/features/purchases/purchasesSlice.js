import { createSelector } from "@reduxjs/toolkit";
import createRecordsSlice from "../../store/createRecordsSlice";
import { sumBy, unique } from "../../lib/math";
import sortRecords from "../../lib/sort";
import { selectProducts, stockAdjusted } from "../inventory/inventorySlice";
import { loadDraft } from "./draftStorage";
import { billBalance, billTotal, emptyDraft, normalizeLines } from "./purchaseBill";

const purchasesSlice = createRecordsSlice({
  name: "purchases",
  field: "bills",
  idPrefix: "bill",
  initialState: { draft: loadDraft() },
  reducers: {
    draftChanged: (state, { payload }) => {
      state.draft = { ...(state.draft ?? emptyDraft()), ...payload, updatedAt: new Date().toISOString() };
    },
    draftReplaced: (state, { payload }) => {
      state.draft = payload;
    },
  },
});

const { added: billAdded, removed: billRemoved } = purchasesSlice.actions;
export const { draftChanged, draftReplaced } = purchasesSlice.actions;

const receiveLine = (line) => (dispatch, getState) => {
  const product = selectProducts(getState()).find((entry) => entry.id === line.productId);
  if (product) dispatch(stockAdjusted({ id: product.id, delta: line.quantity }));
  return { ...line, productId: product?.id ?? null };
};

export const saveBill = ({ updatedAt, ...draft }) => (dispatch) => {
  const lines = normalizeLines(draft.lines).map((line) => dispatch(receiveLine(line)));
  const bill = {
    ...draft,
    lines,
    date: draft.date || new Date().toISOString(),
    freight: Number(draft.freight) || 0,
    paid: Number(draft.paid) || 0,
    draftedAt: updatedAt,
  };
  return dispatch(billAdded({ ...bill, total: billTotal(bill) })).payload;
};

export const undoBill = (bill) => (dispatch) => {
  dispatch(billRemoved(bill.id));
  bill.lines.filter((line) => line.productId).forEach((line) => dispatch(stockAdjusted({ id: line.productId, delta: -line.quantity })));
};

export const selectDraft = (state) => state.purchases.draft;

export const selectBills = createSelector([(state) => state.purchases.bills], (bills) => sortRecords(bills ?? [], { key: "date", direction: "desc" }));

export const selectSuppliers = createSelector([selectBills], (bills) => unique(bills.map((bill) => bill.supplier)));

export const selectUnpaidBills = createSelector([selectBills], (bills) =>
  bills.filter((bill) => billBalance(bill) > 0).map((bill) => ({ ...bill, balance: billBalance(bill) }))
);

export const selectSupplierBalance = createSelector([selectUnpaidBills, (_, supplier) => supplier], (bills, supplier) =>
  sumBy(
    bills.filter((bill) => bill.supplier === supplier),
    (bill) => bill.balance
  )
);

export default purchasesSlice.reducer;
