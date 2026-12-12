import { createSelector } from "@reduxjs/toolkit";
import { isToday } from "date-fns";
import createRecordsSlice from "../../store/createRecordsSlice";
import { sumBy } from "../../lib/math";
import sortRecords from "../../lib/sort";

const salesSlice = createRecordsSlice({ name: "sales", field: "sales", idPrefix: "sale" });

export const { added: saleRecorded } = salesSlice.actions;

export const selectSales = (state) => state.sales.sales;

export const selectTodayTotal = createSelector([selectSales], (sales) =>
  sumBy(sales.filter((sale) => isToday(new Date(sale.date))), (sale) => sale.total)
);

export const selectRecentSales = createSelector([selectSales], (sales) =>
  sortRecords(sales, { key: "date", direction: "desc" }).slice(0, 5)
);

export default salesSlice.reducer;
