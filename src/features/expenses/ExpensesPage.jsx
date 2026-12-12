import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/Button";
import Card from "../../components/Card";
import CardHeader from "../../components/CardHeader";
import DataTable from "../../components/DataTable";
import FormField from "../../components/FormField";
import Page from "../../components/Page";
import Select from "../../components/Select";
import useForm from "../../hooks/useForm";
import useModal from "../../hooks/useModal";
import useSort from "../../hooks/useSort";
import { formatDate, formatMoney } from "../../lib/format";
import { sumBy, totalsBy } from "../../lib/math";
import sortRecords from "../../lib/sort";
import ExpenseChart from "./ExpenseChart";
import { INITIAL_EXPENSE_FILTERS, filterExpenses } from "./expenseFilters";
import ExpenseFormModal from "./ExpenseFormModal";
import { expenseRemoved, selectExpenseCategories, selectExpenses } from "./expensesSlice";

export default function ExpensesPage() {
  const dispatch = useDispatch();
  const expenses = useSelector(selectExpenses);
  const categories = useSelector(selectExpenseCategories);
  const filters = useForm(INITIAL_EXPENSE_FILTERS);
  const [sort, toggleSort] = useSort("date", "desc");
  const editor = useModal();

  const visible = useMemo(() => filterExpenses(expenses, filters.values), [expenses, filters.values]);
  const totals = useMemo(() => totalsBy(visible, (e) => e.category, (e) => e.amount), [visible]);

  const columns = [
    { key: "date", header: "Date", sortable: true, className: "whitespace-nowrap text-sm text-text-secondary", render: (e) => formatDate(e.date) },
    { key: "category", header: "Category", sortable: true, className: "whitespace-nowrap text-sm text-text-primary" },
    { key: "amount", header: "Amount", sortable: true, className: "whitespace-nowrap text-sm text-text-primary", render: (e) => formatMoney(e.amount) },
    { key: "description", header: "Description", className: "text-sm text-text-secondary" },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      className: "whitespace-nowrap text-right text-sm font-medium",
      render: (expense) => (
        <>
          <button type="button" onClick={() => editor.open(expense)} className="text-accent-primary hover:text-accent-primary-hover mr-4">
            Edit
          </button>
          <button type="button" onClick={() => dispatch(expenseRemoved(expense.id))} className="text-error hover:text-error">
            Delete
          </button>
        </>
      ),
    },
  ];

  return (
    <Page>
      <div className="flex justify-between items-center">
        <Button onClick={() => editor.open()}>Add Expense</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Monthly Total</h3>
          <p className="text-3xl font-bold">{formatMoney(sumBy(visible, (e) => e.amount))}</p>
        </Card>
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Category Breakdown</h3>
          <div className="space-y-2">
            {totals.map(({ name, value }) => (
              <div key={name} className="flex justify-between">
                <span>{name}</span>
                <span className="font-semibold">{formatMoney(value)}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <ExpenseChart totals={totals} />
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <FormField label="Month" layout="filter" type="month" className="flex-1" {...filters.field("month")} />
            <FormField
              label="Category"
              layout="filter"
              as={Select}
              options={categories}
              placeholder="All Categories"
              className="flex-1"
              {...filters.field("category")}
            />
          </div>
        </CardHeader>
        <DataTable
          columns={columns}
          rows={sortRecords(visible, sort)}
          sort={sort}
          onSort={toggleSort}
          hoverRows
          emptyMessage="No expenses found"
        />
      </Card>

      {editor.isOpen && <ExpenseFormModal expense={editor.record} onClose={editor.close} />}
    </Page>
  );
}
