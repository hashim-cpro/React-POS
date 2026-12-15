import { createSelector, createSlice } from "@reduxjs/toolkit";
import { sumBy } from "../../../lib/math";
import { billBalance, emptyDraft } from "./purchaseBill";
import { purchasesLoaded, purchaseDraftLoaded } from "../../../engine";

const purchasesSlice = createSlice({
  name: "purchases",
  initialState: { bills: [], suppliers: [], draft: null, draftRestored: false },
  reducers: {
    draftChanged: (state, { payload }) => {
      state.draft = { ...(state.draft ?? emptyDraft()), ...payload, updatedAt: new Date().toISOString() };
    },
    draftReplaced: (state, { payload }) => {
      state.draft = payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(purchasesLoaded, (state, { payload }) => {
        state.bills = payload.bills;
        state.suppliers = payload.suppliers;
      })
      .addCase(purchaseDraftLoaded, (state, { payload }) => {
        if (!state.draftRestored && !state.draft) state.draft = payload;
        state.draftRestored = true;
      });
  },
});

export const { draftChanged, draftReplaced } = purchasesSlice.actions;

export const selectDraft = (state) => state.purchases.draft;

export const selectBills = (state) => state.purchases.bills;

export const selectSuppliers = (state) => state.purchases.suppliers;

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
