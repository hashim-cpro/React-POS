import { forwardRef, useImperativeHandle, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { appConfig } from "../../app/config";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import Form from "../../components/Form";
import Select from "../../components/Select";
import SuggestField from "../../components/SuggestField";
import TextField from "../../components/TextField";
import useAutoFocus from "../../hooks/useAutoFocus";
import useForm from "../../hooks/useForm";
import useShortcut from "../../hooks/useShortcut";
import useToast from "../../hooks/useToast";
import { formatMoney } from "../../lib/format";
import { parseBackdate } from "./expenseStats";
import { PAID_FROM } from "./expensesList";
import { categoryAdded, expenseAdded, expenseRemoved } from "../../data/expenses/commands";
import { selectExpenseCategories } from "./expensesSlice";

const QuickAddExpense = forwardRef(function QuickAddExpense({ onAdded }, ref) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const categories = useSelector(selectExpenseCategories);
  const { values, field, setValue } = useForm({ amount: "", category: "", description: "", paidFrom: PAID_FROM[0] });
  const amountRef = useRef(null);
  useAutoFocus(amountRef);
  useImperativeHandle(ref, () => ({ focus: () => amountRef.current?.focus() }), []);
  useShortcut(shortcuts.newItem, () => amountRef.current?.focus());

  const submit = () => {
    const amount = parseFloat(values.amount);
    const category = values.category.trim();
    if (!(amount > 0) || !category) return;
    const { note, date } = parseBackdate(values.description);
    dispatch(categoryAdded(category));
    const expense = dispatch(expenseAdded({ amount, category, description: note, paidFrom: values.paidFrom, date: date.toISOString() }));
    showToast({
      message: `Added ${category} · ${formatMoney(amount)}`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => dispatch(expenseRemoved(expense.id)) }],
    });
    setValue("amount", "");
    setValue("category", "");
    setValue("description", "");
    onAdded?.(expense);
    amountRef.current?.focus();
  };

  return (
    <Form onSubmit={submit} className="shrink-0 rounded-lg border bg-surface p-4 shadow-card contrast:border-border">
      <div className="grid grid-cols-2 items-end gap-2.5 @lg:grid-cols-[140px_minmax(0,1fr)_minmax(0,2fr)_150px_auto]">
        <TextField
          ref={amountRef}
          label="Amount"
          shortcut={shortcuts.newItem}
          type="number"
          min="0"
          step="0.01"
          numeric
          prefix={appConfig.currencySymbol}
          required
          {...field("amount")}
        />
        <SuggestField label="Category" suggestions={categories} placeholder={`${categories.slice(0, 3).join(", ")}…`} required {...field("category")} />
        <TextField label="Note" placeholder="Optional" className="col-span-2 @lg:col-span-1" {...field("description")} />
        <TextField label="Paid from" as={Select} options={PAID_FROM} {...field("paidFrom")} />
        <Button type="submit" variant="primary" shortcut={shortcuts.submit}>
          Add
        </Button>
      </div>
      <p className="mt-2 font-sans text-caption text-text-muted">
        Enter saves and clears the row for the next one. Date is today; type T-1 in the note to backdate. Drawer payments come off the expected cash.
      </p>
    </Form>
  );
});

export default QuickAddExpense;
