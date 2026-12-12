import { useDispatch } from "react-redux";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";
import DataTable from "../../components/DataTable";
import IconButton from "../../components/IconButton";
import { formatCurrency, formatDate } from "../../lib/format";
import { expenseRemoved } from "./expensesSlice";

export default function ExpenseTable({ expenses, sort, onSort, onEdit }) {
  const dispatch = useDispatch();

  const columns = [
    { key: "date", header: "Date", render: (expense) => formatDate(expense.date) },
    { key: "category", header: "Category" },
    { key: "amount", header: "Amount", align: "right", render: (expense) => formatCurrency(expense.amount) },
    { key: "description", header: "Description", sortable: false },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      sortable: false,
      render: (expense) => (
        <span className="inline-flex gap-1">
          <IconButton icon={PencilSquareIcon} label="Edit expense" onClick={() => onEdit(expense)} />
          <IconButton
            icon={TrashIcon}
            label="Delete expense"
            variant="ghost-danger"
            onClick={() => dispatch(expenseRemoved(expense.id))}
          />
        </span>
      ),
    },
  ];

  return <DataTable columns={columns} rows={expenses} sort={sort} onSort={onSort} emptyMessage="No expenses found" />;
}
