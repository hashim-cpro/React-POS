import { useState } from "react";
import { useDispatch } from "react-redux";
import Alert from "../../components/Alert";
import Form from "../../components/Form";
import FormActions from "../../components/FormActions";
import FormField from "../../components/FormField";
import Modal from "../../components/Modal";
import TextArea from "../../components/TextArea";
import useForm from "../../hooks/useForm";
import { toDateInput } from "../../lib/format";
import { recordPurchase } from "./purchasesSlice";

export default function PurchaseFormModal({ product, onClose }) {
  const dispatch = useDispatch();
  const { values, field } = useForm({ quantity: "", costPerUnit: "", supplier: "", date: toDateInput(), notes: "" });
  const [error, setError] = useState("");

  const submit = () => {
    const quantity = parseInt(values.quantity, 10);
    const costPerUnit = parseFloat(values.costPerUnit);
    if (quantity <= 0) {
      setError("Quantity must be greater than 0");
      return;
    }
    if (costPerUnit <= 0) {
      setError("Cost per unit must be greater than 0");
      return;
    }
    dispatch(recordPurchase(product, { ...values, quantity, costPerUnit, date: new Date(values.date).toISOString() }));
    onClose();
  };

  return (
    <Modal variant="dialog" title="Add Stock Purchase" onClose={onClose}>
      <p className="text-text-secondary mb-4">Product: {product.name}</p>
      {error && <Alert className="mb-4 p-3 rounded-md">{error}</Alert>}
      <Form onSubmit={submit} className="space-y-4">
        <FormField label="Purchase Date" type="date" required {...field("date")} />
        <FormField label="Quantity" type="number" min="1" required {...field("quantity")} />
        <FormField label="Cost per Unit" type="number" min="0.01" step="0.01" required {...field("costPerUnit")} />
        <FormField label="Supplier" required {...field("supplier")} />
        <FormField label="Notes" as={TextArea} {...field("notes")} />
        <FormActions submitLabel="Add Purchase" onCancel={onClose} />
      </Form>
    </Modal>
  );
}
