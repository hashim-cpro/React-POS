import { useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PlusIcon } from "@heroicons/react/24/outline";
import { appConfig } from "../../app/config";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import Form from "../../components/Form";
import SuggestField from "../../components/SuggestField";
import TextField from "../../components/TextField";
import useAutoFocus from "../../hooks/useAutoFocus";
import useForm from "../../hooks/useForm";
import useToast from "../../hooks/useToast";
import { formatMoney, toDateInput } from "../../lib/format";
import { categoryAdded, expenseAdded, expenseRemoved, selectExpenseCategories } from "./expensesSlice";

export default function QuickAddExpense() {
  const dispatch = useDispatch();
  const showToast = useToast();
  const categories = useSelector(selectExpenseCategories);
  const { values, field, setValue } = useForm({ amount: "", category: "", description: "", date: toDateInput() });
  const amountRef = useRef(null);
  useAutoFocus(amountRef);

  const submit = () => {
    const amount = parseFloat(values.amount);
    const category = values.category.trim();
    if (!(amount > 0) || !category) return;
    dispatch(categoryAdded(category));
    const { payload: expense } = dispatch(
      expenseAdded({ amount, category, description: values.description.trim(), date: new Date(values.date).toISOString() })
    );
    showToast({
      message: `Added ${category} · ${formatMoney(amount)}`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => dispatch(expenseRemoved(expense.id)) }],
    });
    setValue("amount", "");
    setValue("description", "");
    amountRef.current?.focus();
  };

  return (
    <Form onSubmit={submit} className="grid grid-cols-2 items-end gap-3 rounded-lg border bg-surface p-4 shadow-card contrast:border-border lg:grid-cols-[140px_minmax(0,1fr)_minmax(0,1.4fr)_150px_auto]">
      <TextField ref={amountRef} label="Amount" type="number" min="0" step="0.01" numeric prefix={appConfig.currencySymbol} required {...field("amount")} />
      <SuggestField label="Category" suggestions={categories} placeholder="Rent, supplies…" required {...field("category")} />
      <TextField label="Note" placeholder="What was it for?" className="col-span-2 lg:col-span-1" {...field("description")} />
      <TextField label="Date" type="date" required {...field("date")} />
      <Button type="submit" variant="primary" icon={PlusIcon} shortcut={shortcuts.submit}>
        Add expense
      </Button>
    </Form>
  );
}
