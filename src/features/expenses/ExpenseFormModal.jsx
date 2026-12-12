import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import FormModal from "../../components/FormModal";
import Input from "../../components/Input";
import Select from "../../components/Select";
import TextArea from "../../components/TextArea";
import useForm from "../../hooks/useForm";
import { toDateInput } from "../../lib/format";
import { categoryAdded, expenseAdded, expenseUpdated, selectExpenseCategories } from "./expensesSlice";

const toFormValues = (expense) => ({
  date: toDateInput(expense?.date),
  category: expense?.category ?? "",
  amount: expense ? String(expense.amount) : "",
  description: expense?.description ?? "",
});

export default function ExpenseFormModal({ expense, onClose }) {
  const dispatch = useDispatch();
  const categories = useSelector(selectExpenseCategories);
  const { values, field, setValue } = useForm(toFormValues(expense));
  const [newCategory, setNewCategory] = useState(null);

  const addCategory = () => {
    const name = newCategory.trim();
    if (!name) return;
    dispatch(categoryAdded(name));
    setValue("category", name);
    setNewCategory(null);
  };

  const submit = () => {
    const record = { ...values, amount: Number(values.amount), date: new Date(values.date).toISOString() };
    dispatch(expense ? expenseUpdated({ ...record, id: expense.id }) : expenseAdded(record));
    onClose();
  };

  return (
    <FormModal
      title={expense ? "Edit Expense" : "Add New Expense"}
      submitLabel={expense ? "Save Changes" : "Add Expense"}
      onSubmit={submit}
      onClose={onClose}
    >
      <FormField label="Date" type="date" required {...field("date")} />
      {newCategory === null ? (
        <div className="flex items-end gap-2">
          <FormField label="Category" as={Select} options={categories} placeholder="Select Category" required className="flex-1" {...field("category")} />
          <Button variant="secondary" onClick={() => setNewCategory("")}>
            New
          </Button>
        </div>
      ) : (
        <div className="flex gap-2">
          <Input
            autoFocus
            placeholder="Enter new category"
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
          />
          <Button onClick={addCategory}>Add</Button>
          <Button variant="secondary" onClick={() => setNewCategory(null)}>
            Cancel
          </Button>
        </div>
      )}
      <FormField label="Amount" type="number" min="0" step="0.01" required {...field("amount")} />
      <FormField label="Description" as={TextArea} required {...field("description")} />
    </FormModal>
  );
}
