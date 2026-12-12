import createRecordsSlice from "../../store/createRecordsSlice";

const DEFAULT_CATEGORIES = ["Rent", "Salaries", "Utilities", "Supplies", "Marketing", "Insurance", "Maintenance", "Other"];

const expensesSlice = createRecordsSlice({
  name: "expenses",
  field: "expenses",
  idPrefix: "exp",
  initialState: { categories: DEFAULT_CATEGORIES },
  reducers: {
    categoryAdded: (state, { payload }) => {
      if (!state.categories.includes(payload)) state.categories.push(payload);
    },
  },
});

export const {
  added: expenseAdded,
  updated: expenseUpdated,
  removed: expenseRemoved,
  restored: expenseRestored,
  categoryAdded,
} = expensesSlice.actions;

export const selectExpenses = (state) => state.expenses.expenses;
export const selectExpenseCategories = (state) => state.expenses.categories;

export default expensesSlice.reducer;
