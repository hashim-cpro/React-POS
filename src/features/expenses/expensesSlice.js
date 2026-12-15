import createRecordsSlice from "../../store/createRecordsSlice";
import { recordActions } from "../../store/recordActions";
import { storeConfigLoaded } from "../../store/remoteActions";

const DEFAULT_CATEGORIES = ["Rent", "Salaries", "Utilities", "Supplies", "Marketing", "Insurance", "Maintenance", "Other"];

const expensesSlice = createRecordsSlice({
  name: "expenses",
  initialState: { categories: DEFAULT_CATEGORIES },
  reducers: {
    categoryAdded: (state, { payload }) => {
      if (!state.categories.includes(payload)) state.categories.push(payload);
    },
  },
  extraReducers: (builder) =>
    builder.addCase(storeConfigLoaded, (state, { payload }) => {
      if ("expenses" in payload) state.categories = Array.isArray(payload.expenses) ? payload.expenses : DEFAULT_CATEGORIES;
    }),
});

const expenses = recordActions("expenses");

export const { categoryAdded } = expensesSlice.actions;
export const expenseAdded = expenses.added;
export const expenseUpdated = expenses.updated;
export const expenseRemoved = expenses.removed;
export const expenseRestored = expenses.restored;

export const selectExpenses = (state) => state.expenses.expenses;
export const selectExpenseCategories = (state) => state.expenses.categories;

export default expensesSlice.reducer;
