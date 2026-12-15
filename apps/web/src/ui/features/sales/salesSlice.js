import { createSelector, createSlice } from "@reduxjs/toolkit";
import { DOCUMENT_PREFIXES, formatDocumentNumber } from "@orderup/domain";
import { isToday } from "date-fns";
import { sumBy } from "../../../lib/math";
import sortRecords from "../../../lib/sort";
import { salesLoaded, heldLoaded } from "../../../engine";

const NONE = [];

const salesSlice = createSlice({
  name: "sales",
  initialState: { sales: [], parties: [], held: [], numbering: { devicePrefix: "L", next: 1 } },
  reducers: {
    numberClaimed: (state) => {
      state.numbering.next += 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(salesLoaded, (state, { payload }) => {
        state.sales = payload.sales;
        state.parties = payload.parties;
        state.numbering = { ...payload.numbering, next: Math.max(payload.numbering.next, state.numbering.next) };
      })
      .addCase(heldLoaded, (state, { payload }) => {
        state.held = payload;
      });
  },
});

export const { numberClaimed } = salesSlice.actions;

export const selectSales = (state) => state.sales.sales;
export const selectHeld = (state) => state.sales.held ?? NONE;
export const selectParties = (state) => state.sales.parties ?? NONE;
export const selectNumbering = (state) => state.sales.numbering;
export const selectNextNumber = createSelector([selectNumbering], ({ devicePrefix, next }) => formatDocumentNumber(DOCUMENT_PREFIXES.sales, devicePrefix, next));
export const selectParty = (state, id) => selectParties(state).find((party) => party.id === id) ?? null;

export const selectTodaySales = createSelector([selectSales], (sales) => sales.filter((sale) => isToday(new Date(sale.date))));

export const selectTodayTotal = createSelector([selectTodaySales], (sales) => sumBy(sales, (sale) => sale.total));

export const selectRecentSales = createSelector([selectSales], (sales) => sortRecords(sales, { key: "date", direction: "desc" }).slice(0, 6));

export const billNumber = (sale) => (sale.number ? `#${sale.number}` : `#${sale.id.slice(-6).toUpperCase()}`);

export const findBill = (sales, query) => {
  const wanted = query.trim().replace(/^#/, "").toLowerCase();
  if (!wanted) return null;
  return sales.find((sale) => String(sale.number ?? "").toLowerCase() === wanted || sale.id.toLowerCase() === wanted) ?? null;
};

export const returnedQuantities = (sales, saleId) =>
  sales
    .filter((sale) => sale.returnOf === saleId)
    .flatMap((sale) => sale.items)
    .reduce((totals, item) => ({ ...totals, [item.id]: (totals[item.id] ?? 0) - item.quantity }), {});

export default salesSlice.reducer;
