import { useDispatch } from "react-redux";
import Form from "../../components/Form";
import FormActions from "../../components/FormActions";
import FormField from "../../components/FormField";
import Modal from "../../components/Modal";
import TextArea from "../../components/TextArea";
import useForm from "../../hooks/useForm";
import { toDateInput } from "../../lib/format";
import ExpenseCategoryField from "./ExpenseCategoryField";
import { expenseAdded, expenseUpdated } from "./expensesSlice";

const toFormValues = (expense) => ({
  date: toDateInput(expense?.date),
  category: expense?.category ?? "",
  amount: expense ? String(expense.amount) : "",
  description: expense?.description ?? "",
});

export default function ExpenseFormModal({ expense, onClose }) {
  const dispatch = useDispatch();
  const { values, field, setValue } = useForm(toFormValues(expense));

  const submit = () => {
    const record = { ...values, amount: parseFloat(values.amount), date: new Date(values.date).toISOString() };
    dispatch(expense ? expenseUpdated({ ...record, id: expense.id }) : expenseAdded(record));
    onClose();
  };

  return (
    <Modal variant="dialog" title={expense ? "Edit Expense" : "Add New Expense"} onClose={onClose}>
      <Form onSubmit={submit} className="space-y-4">
        <FormField label="Date" type="date" required {...field("date")} />
        <ExpenseCategoryField value={values.category} onChange={(category) => setValue("category", category)} />
        <FormField label="Amount" type="number" step="0.01" min="0" required {...field("amount")} />
        <FormField label="Description" as={TextArea} required {...field("description")} />
        <FormActions submitLabel={expense ? "Save Changes" : "Add Expense"} onCancel={onClose} />
      </Form>
    </Modal>
  );
}
