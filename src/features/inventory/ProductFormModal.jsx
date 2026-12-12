import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import FormField from "../../components/FormField";
import FormModal from "../../components/FormModal";
import TextArea from "../../components/TextArea";
import useForm from "../../hooks/useForm";
import { unique } from "../../lib/math";
import { priceErrors, suggestedPrices } from "../../lib/pricing";
import { productAdded, productUpdated, selectProducts } from "./inventorySlice";
import generateSku from "./sku";

const EMPTY_PRODUCT = {
  name: "",
  purchaseRate: "",
  retailPrice: "",
  wholesalePrice: "",
  minWholesaleQty: "10",
  quantity: "",
  minStockLevel: "5",
  category: "",
  location: "",
  description: "",
  image: "",
};

const NUMBER_FIELDS = ["purchaseRate", "retailPrice", "wholesalePrice", "minWholesaleQty", "quantity", "minStockLevel"];

const toFormValues = (product) =>
  product
    ? { ...EMPTY_PRODUCT, ...product, ...Object.fromEntries(NUMBER_FIELDS.map((key) => [key, String(product[key] ?? "")])) }
    : EMPTY_PRODUCT;

const toProduct = (values) => ({
  ...values,
  ...Object.fromEntries(NUMBER_FIELDS.map((key) => [key, Number(values[key])])),
});

const isDuplicate = (products, candidate, editingId) =>
  products.some(
    (product) =>
      product.id !== editingId &&
      product.name.toLowerCase() === candidate.name.toLowerCase() &&
      product.category.toLowerCase() === candidate.category.toLowerCase()
  );

export default function ProductFormModal({ product, onClose }) {
  const dispatch = useDispatch();
  const products = useSelector(selectProducts);
  const { values, field } = useForm(toFormValues(product));
  const [error, setError] = useState("");
  const suggested = suggestedPrices(Number(values.purchaseRate) || 0);

  const submit = () => {
    const candidate = toProduct(values);
    if (isDuplicate(products, candidate, product?.id)) {
      setError(`A product named "${candidate.name}" already exists in the "${candidate.category}" category`);
      return;
    }
    const errors = priceErrors(candidate);
    if (errors.length) {
      setError(errors.join("\n"));
      return;
    }
    dispatch(
      product
        ? productUpdated({ ...candidate, id: product.id })
        : productAdded({ ...candidate, sku: generateSku(candidate.category, products) })
    );
    onClose();
  };

  return (
    <FormModal
      title={product ? "Edit Product" : "Add New Product"}
      size="lg"
      error={error}
      submitLabel={product ? "Save Changes" : "Add Product"}
      onSubmit={submit}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Name" className="sm:col-span-2" required {...field("name")} />
        <FormField label="Purchase Rate" type="number" min="0" step="any" required {...field("purchaseRate")} />
        <FormField label="Retail Price" type="number" min="0" step="any" placeholder={`≥ ${suggested.retail}`} required {...field("retailPrice")} />
        <FormField label="Wholesale Price" type="number" min="0" step="any" placeholder={`≈ ${suggested.wholesale}`} required {...field("wholesalePrice")} />
        <FormField label="Min. Wholesale Quantity" type="number" min="1" required {...field("minWholesaleQty")} />
        <FormField label="Current Stock" type="number" min="0" required {...field("quantity")} />
        <FormField label="Min. Stock Level" type="number" min="0" required {...field("minStockLevel")} />
        <FormField label="Category" suggestions={unique(products.map((entry) => entry.category))} required {...field("category")} />
        <FormField label="Location" {...field("location")} />
        {product && <FormField label="SKU" value={product.sku} disabled readOnly />}
        <FormField label="Description" as={TextArea} className="sm:col-span-2" {...field("description")} />
        <FormField label="Image URL" type="url" placeholder="https://example.com/image.jpg" className="sm:col-span-2" {...field("image")} />
      </div>
    </FormModal>
  );
}
