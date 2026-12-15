import { createSlice } from "@reduxjs/toolkit";

const expensesSlice = createSlice({
  name: "expenses",
  initialState: { expenses: [], categories: [] },
  reducers: {
    expensesLoaded: (_, { payload }) => payload,
  },
});

export const { expensesLoaded } = expensesSlice.actions;

export const selectExpenses = (state) => state.expenses.expenses;
export const selectExpenseCategories = (state) => state.expenses.categories;

export default expensesSlice.reducer;
