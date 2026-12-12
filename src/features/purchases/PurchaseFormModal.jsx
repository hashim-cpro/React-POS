import { useDispatch } from "react-redux";
import FormField from "../../components/FormField";
import FormModal from "../../components/FormModal";
import Text from "../../components/Text";
import TextArea from "../../components/TextArea";
import useForm from "../../hooks/useForm";
import { toDateInput } from "../../lib/format";
import { recordPurchase } from "./purchasesSlice";

export default function PurchaseFormModal({ product, onClose }) {
  const dispatch = useDispatch();
  const { values, field } = useForm({
    date: toDateInput(),
    quantity: "",
    costPerUnit: String(product.purchaseRate ?? ""),
    supplier: "",
    notes: "",
  });

  const submit = () => {
    dispatch(
      recordPurchase(product, {
        ...values,
        quantity: Number(values.quantity),
        costPerUnit: Number(values.costPerUnit),
        date: new Date(values.date).toISOString(),
      })
    );
    onClose();
  };

  return (
    <FormModal title="Add Stock Purchase" submitLabel="Add Purchase" onSubmit={submit} onClose={onClose}>
      <Text variant="muted">Product: {product.name}</Text>
      <FormField label="Purchase Date" type="date" required {...field("date")} />
      <FormField label="Quantity" type="number" min="1" step="1" required {...field("quantity")} />
      <FormField label="Cost per Unit" type="number" min="0.01" step="0.01" required {...field("costPerUnit")} />
      <FormField label="Supplier" required {...field("supplier")} />
      <FormField label="Notes" as={TextArea} {...field("notes")} />
    </FormModal>
  );
}
