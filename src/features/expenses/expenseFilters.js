import { endOfMonth, parseISO, startOfMonth } from "date-fns";
import { toMonthInput } from "../../lib/format";

export const INITIAL_EXPENSE_FILTERS = { month: toMonthInput(), category: "" };

export const filterExpenses = (expenses, { month, category }) => {
  const start = startOfMonth(parseISO(month));
  const end = endOfMonth(start);
  return expenses.filter((expense) => {
    const date = parseISO(expense.date);
    return (!category || expense.category === category) && date >= start && date <= end;
  });
};
