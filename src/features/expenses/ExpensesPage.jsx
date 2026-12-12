import { useMemo } from "react";
import { useSelector } from "react-redux";
import Page from "../../components/Page";
import Select from "../../components/Select";
import Toolbar from "../../components/Toolbar";
import useForm from "../../hooks/useForm";
import useModal from "../../hooks/useModal";
import useSort from "../../hooks/useSort";
import { sumBy, totalsBy } from "../../lib/math";
import sortRecords from "../../lib/sort";
import TopBarActions from "../../layout/TopBarActions";
import ExpenseDialog from "./ExpenseDialog";
import { INITIAL_EXPENSE_FILTERS, filterExpenses } from "./expenseFilters";
import ExpensesTable from "./ExpensesTable";
import { selectExpenseCategories, selectExpenses } from "./expensesSlice";
import MonthPicker from "./MonthPicker";
import MonthSummary from "./MonthSummary";
import QuickAddExpense from "./QuickAddExpense";

export default function ExpensesPage() {
  const expenses = useSelector(selectExpenses);
  const categories = useSelector(selectExpenseCategories);
  const filters = useForm(INITIAL_EXPENSE_FILTERS);
  const [sort, toggleSort] = useSort("date", "desc");
  const editor = useModal();

  const monthExpenses = useMemo(() => filterExpenses(expenses, { ...filters.values, category: "" }), [expenses, filters.values]);
  const visible = useMemo(
    () => sortRecords(filterExpenses(expenses, filters.values), sort),
    [expenses, filters.values, sort]
  );
  const totals = useMemo(() => totalsBy(monthExpenses, (expense) => expense.category, (expense) => expense.amount), [monthExpenses]);

  return (
    <Page>
      <TopBarActions>
        <MonthPicker className="hidden md:flex" {...filters.field("month")} />
      </TopBarActions>
      <QuickAddExpense />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_var(--size-cart)]">
        <div className="flex min-w-0 flex-col gap-3">
          <Toolbar>
            <MonthPicker className="md:hidden" {...filters.field("month")} />
            <Select size="sm" options={categories} placeholder="Category: all" aria-label="Category" {...filters.field("category")} />
          </Toolbar>
          <ExpensesTable expenses={visible} sort={sort} onSort={toggleSort} onEdit={editor.open} />
        </div>
        <MonthSummary month={filters.values.month} total={sumBy(monthExpenses, (expense) => expense.amount)} totals={totals} />
      </div>
      {editor.isOpen && <ExpenseDialog expense={editor.record} onClose={editor.close} />}
    </Page>
  );
}
