import { createSelector } from "@reduxjs/toolkit";
import createRecordsSlice from "../../store/createRecordsSlice";
import { sumBy, unique } from "../../lib/math";
import sortRecords from "../../lib/sort";
import { createRecord, removeRecord } from "../../store/recordActions";
import { selectProducts } from "../inventory/inventorySlice";
import { loadDraft } from "./draftStorage";
import { billBalance, billTotal, emptyDraft, normalizeLines } from "./purchaseBill";

const purchasesSlice = createRecordsSlice({
  name: "purchases",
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

export const { draftChanged, draftReplaced } = purchasesSlice.actions;

const knownProduct = (products, line) => (products.some((product) => product.id === line.productId) ? line.productId : null);

export const saveBill = ({ updatedAt, ...draft }) => (dispatch, getState) => {
  const products = selectProducts(getState());
  const lines = normalizeLines(draft.lines).map((line) => ({ ...line, productId: knownProduct(products, line) }));
  const bill = {
    ...draft,
    lines,
    date: draft.date || new Date().toISOString(),
    freight: Number(draft.freight) || 0,
    paid: Number(draft.paid) || 0,
    draftedAt: updatedAt,
  };
  return dispatch(createRecord("purchases", { ...bill, total: billTotal(bill) }));
};

export const undoBill = (bill) => removeRecord("purchases", bill.id);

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
