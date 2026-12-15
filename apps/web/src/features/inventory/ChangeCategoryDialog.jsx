import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import Dialog from "../../components/Dialog";
import SuggestField from "../../components/SuggestField";
import useToast from "../../hooks/useToast";
import { unique } from "../../lib/math";
import { productUpdated } from "../../data/inventory/commands";
import { selectProducts } from "./inventorySlice";

export default function ChangeCategoryDialog({ products, onClose }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const all = useSelector(selectProducts);
  const categories = useMemo(() => unique(all.map((product) => product.category)), [all]);
  const [category, setCategory] = useState("");

  const submit = () => {
    const name = category.trim();
    if (!name) return;
    const previous = products.map(({ id, category: before }) => ({ id, category: before }));
    products.forEach((product) => dispatch(productUpdated({ id: product.id, category: name })));
    onClose();
    showToast({
      message: `Moved ${products.length} ${products.length === 1 ? "product" : "products"} to ${name}`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => previous.forEach((entry) => dispatch(productUpdated(entry))) }],
    });
  };

  return (
    <Dialog title="Change category" description={`${products.length} selected`} onClose={onClose} onSubmit={submit} submitLabel="Change category">
      <SuggestField label="Category" suggestions={categories} required value={category} onChange={(event) => setCategory(event.target.value)} />
    </Dialog>
  );
}
