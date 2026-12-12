import { createSelector } from "@reduxjs/toolkit";
import { isToday } from "date-fns";
import createRecordsSlice from "../../store/createRecordsSlice";
import { sumBy } from "../../lib/math";
import sortRecords from "../../lib/sort";
import { stockAdjusted } from "../inventory/inventorySlice";

const salesSlice = createRecordsSlice({ name: "sales", field: "sales", idPrefix: "sale" });

export const { added: saleRecorded, removed: saleRemoved } = salesSlice.actions;

export const selectSales = (state) => state.sales.sales;

export const selectTodaySales = createSelector([selectSales], (sales) => sales.filter((sale) => isToday(new Date(sale.date))));

export const selectTodayTotal = createSelector([selectTodaySales], (sales) => sumBy(sales, (sale) => sale.total));

export const selectRecentSales = createSelector([selectSales], (sales) =>
  sortRecords(sales, { key: "date", direction: "desc" }).slice(0, 6)
);

export const voidSale = (sale) => (dispatch) => {
  dispatch(saleRemoved(sale.id));
  sale.items.forEach((item) => dispatch(stockAdjusted({ id: item.id, delta: item.quantity })));
};

export default salesSlice.reducer;
