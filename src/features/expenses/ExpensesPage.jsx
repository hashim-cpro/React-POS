import { useMemo } from "react";
import { useSelector } from "react-redux";
import { BanknotesIcon, PlusIcon } from "@heroicons/react/24/outline";
import Button from "../../components/Button";
import Card from "../../components/Card";
import DetailRow from "../../components/DetailRow";
import FormField from "../../components/FormField";
import Grid from "../../components/Grid";
import Page from "../../components/Page";
import Select from "../../components/Select";
import StatCard from "../../components/StatCard";
import useForm from "../../hooks/useForm";
import useModal from "../../hooks/useModal";
import useSort from "../../hooks/useSort";
import { formatCurrency } from "../../lib/format";
import { sumBy, totalsBy } from "../../lib/math";
import sortRecords from "../../lib/sort";
import ExpenseChart from "./ExpenseChart";
import { INITIAL_EXPENSE_FILTERS, filterExpenses } from "./expenseFilters";
import ExpenseFormModal from "./ExpenseFormModal";
import { selectExpenseCategories, selectExpenses } from "./expensesSlice";
import ExpenseTable from "./ExpenseTable";

export default function ExpensesPage() {
  const expenses = useSelector(selectExpenses);
  const categories = useSelector(selectExpenseCategories);
  const filters = useForm(INITIAL_EXPENSE_FILTERS);
  const [sort, toggleSort] = useSort("date", "desc");
  const editor = useModal();

  const visible = useMemo(() => filterExpenses(expenses, filters.values), [expenses, filters.values]);
  const totals = useMemo(() => totalsBy(visible, (e) => e.category, (e) => e.amount), [visible]);

  return (
    <Page
      actions={
        <Button icon={PlusIcon} onClick={() => editor.open()}>
          Add Expense
        </Button>
      }
    >
      <Grid columns={3}>
        <StatCard label="Monthly Total" value={formatCurrency(sumBy(visible, (e) => e.amount))} icon={BanknotesIcon} />
        <Card title="Category Breakdown">
          <div className="space-y-2">
            {totals.map(({ name, value }) => (
              <DetailRow key={name} label={name} value={formatCurrency(value)} />
            ))}
          </div>
        </Card>
        <Card title="Expense Distribution">
          <ExpenseChart totals={totals} />
        </Card>
      </Grid>

      <Card
        flush
        actions={
          <div className="grid w-full gap-4 sm:grid-cols-2">
            <FormField label="Month" type="month" {...filters.field("month")} />
            <FormField label="Category" as={Select} options={categories} placeholder="All Categories" {...filters.field("category")} />
          </div>
        }
      >
        <ExpenseTable expenses={sortRecords(visible, sort)} sort={sort} onSort={toggleSort} onEdit={editor.open} />
      </Card>

      {editor.isOpen && <ExpenseFormModal expense={editor.record} onClose={editor.close} />}
    </Page>
  );
}
