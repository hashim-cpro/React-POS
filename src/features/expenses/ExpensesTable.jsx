import { useDispatch } from "react-redux";
import { TrashIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import DataTable from "../../components/DataTable";
import useToast from "../../hooks/useToast";
import { formatAmount, formatDay, formatMoney } from "../../lib/format";
import { expenseRemoved, expenseRestored } from "./expensesSlice";

export default function ExpensesTable({ expenses, sort, onSort, onEdit }) {
  const dispatch = useDispatch();
  const showToast = useToast();

  const remove = (expense) => {
    dispatch(expenseRemoved(expense.id));
    showToast({
      message: `Deleted ${expense.category} · ${formatMoney(expense.amount)}`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => dispatch(expenseRestored(expense)) }],
    });
  };

  const columns = [
    { key: "date", header: "Date", sortable: true, phone: "meta", render: (expense) => formatDay(expense.date) },
    { key: "category", header: "Category", sortable: true, primary: true, phone: "title" },
    { key: "description", header: "Note", showFrom: "lg", phone: "meta", className: "max-w-[320px] truncate" },
    { key: "amount", header: "Amount", sortable: true, numeric: true, phone: "figure", render: (expense) => formatAmount(expense.amount) },
    {
      key: "actions",
      header: "",
      phone: "meta",
      className: "w-12",
      render: (expense) => (
        <Button
          variant="ghost"
          size="sm"
          icon={TrashIcon}
          aria-label={`Delete ${expense.category} expense`}
          onClick={(event) => {
            event.stopPropagation();
            remove(expense);
          }}
        />
      ),
    },
  ];

  return <DataTable columns={columns} rows={expenses} sort={sort} onSort={onSort} onRowClick={onEdit} emptyMessage="No expenses in this month." />;
}
