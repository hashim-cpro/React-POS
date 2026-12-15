import { useDispatch, useSelector } from "react-redux";
import { appConfig } from "../../app/config";
import Dialog from "../../components/Dialog";
import Select from "../../components/Select";
import SuggestField from "../../components/SuggestField";
import TextField from "../../components/TextField";
import useForm from "../../hooks/useForm";
import useToast from "../../hooks/useToast";
import { toDateInput } from "../../lib/format";
import { PAID_FROM, REPEATS } from "./expensesList";
import { categoryAdded, expenseUpdated } from "../../data/expenses/commands";
import { selectExpenseCategories } from "./expensesSlice";

export default function ExpenseDialog({ expense, onClose }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const categories = useSelector(selectExpenseCategories);
  const { values, field } = useForm({
    amount: String(expense.amount),
    category: expense.category,
    description: expense.description ?? "",
    date: toDateInput(expense.date),
    paidFrom: expense.paidFrom ?? PAID_FROM[0],
    repeats: expense.repeats ?? "",
  });

  const submit = () => {
    const category = values.category.trim();
    dispatch(categoryAdded(category));
    dispatch(expenseUpdated({ ...values, repeats: values.repeats || null, category, id: expense.id, amount: parseFloat(values.amount), date: new Date(values.date).toISOString() }));
    showToast({ message: `Saved ${category} expense` });
    onClose();
  };

  return (
    <Dialog title="Edit expense" onClose={onClose} onSubmit={submit} submitLabel="Save expense">
      <TextField label="Amount" type="number" min="0" step="0.01" numeric prefix={appConfig.currencySymbol} required {...field("amount")} />
      <SuggestField label="Category" suggestions={categories} required {...field("category")} />
      <TextField label="Note" {...field("description")} />
      <div className="grid grid-cols-3 gap-3">
        <TextField label="Date" type="date" required {...field("date")} />
        <TextField label="Paid from" as={Select} options={PAID_FROM} {...field("paidFrom")} />
        <TextField label="Repeats" as={Select} options={REPEATS} placeholder="Never" {...field("repeats")} />
      </div>
    </Dialog>
  );
}
