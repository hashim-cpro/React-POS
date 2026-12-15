import { createSlice } from "@reduxjs/toolkit";
import { expensesLoaded } from "../../../engine";

const expensesSlice = createSlice({
  name: "expenses",
  initialState: { expenses: [], categories: [] },
  reducers: {},
  extraReducers: (builder) => builder.addCase(expensesLoaded, (_, { payload }) => payload),
});

export const selectExpenses = (state) => state.expenses.expenses;
export const selectExpenseCategories = (state) => state.expenses.categories;

export default expensesSlice.reducer;
