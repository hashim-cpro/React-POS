import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Alert from "../../components/Alert";
import Form from "../../components/Form";
import FormActions from "../../components/FormActions";
import FormField from "../../components/FormField";
import Modal from "../../components/Modal";
import TextArea from "../../components/TextArea";
import useForm from "../../hooks/useForm";
import { unique } from "../../lib/math";
import { priceErrors, suggestedPrices } from "../../lib/pricing";
import CategoryField from "./CategoryField";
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

const NUMBER_INPUT = { type: "number", min: "0", required: true };

export default function ProductFormModal({ product, onClose }) {
  const dispatch = useDispatch();
  const products = useSelector(selectProducts);
  const { values, field, setValue } = useForm(toFormValues(product));
  const [error, setError] = useState("");
  const [pricingErrors, setPricingErrors] = useState([]);
  const suggested = suggestedPrices(Number(values.purchaseRate) || 0);

  const submit = () => {
    const candidate = toProduct(values);
    if (isDuplicate(products, candidate, product?.id)) {
      setError(`A product named "${candidate.name}" already exists in the "${candidate.category}" category`);
      return;
    }
    const errors = priceErrors(candidate);
    if (errors.length) {
      setPricingErrors(errors);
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
    <Modal title={product ? "Edit Product" : "Add New Product"} className="p-8 max-w-2xl" onClose={onClose}>
      {error && <Alert className="mb-4 p-3 rounded-md">{error}</Alert>}
      {pricingErrors.length > 0 && (
        <Alert className="mb-4 p-3 rounded-md">
          {pricingErrors.map((message) => (
            <div key={message}>{message}</div>
          ))}
        </Alert>
      )}
      <Form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Name"
            className="sm:col-span-2"
            required
            {...field("name")}
            onChange={(event) => {
              setValue("name", event.target.value);
              setError("");
            }}
          />
          <FormField label="Purchase Rate" {...NUMBER_INPUT} step="1" {...field("purchaseRate")} />
          <FormField label="Retail Price" {...NUMBER_INPUT} step="1" placeholder={`>=${suggested.retail}`} {...field("retailPrice")} />
          <FormField label="Wholesale Price" {...NUMBER_INPUT} step="1" placeholder={`>=${suggested.wholesale}`} {...field("wholesalePrice")} />
          <FormField label="Min. Wholesale Quantity" {...NUMBER_INPUT} min="1" {...field("minWholesaleQty")} />
          <FormField label="Current Stock" {...NUMBER_INPUT} {...field("quantity")} />
          <FormField label="Min. Stock Level" {...NUMBER_INPUT} {...field("minStockLevel")} />
          <CategoryField
            value={values.category}
            categories={unique(products.map((entry) => entry.category))}
            onChange={(category) => {
              setValue("category", category);
              setError("");
            }}
          />
          <FormField label="Location" {...field("location")} />
          {product && <FormField label="SKU" controlClassName="bg-bg-tertiary" value={product.sku ?? ""} disabled readOnly />}
          <FormField label="Description" as={TextArea} className="sm:col-span-2" {...field("description")} />
          <FormField
            label="Image URL"
            type="url"
            placeholder="https://example.com/image.jpg"
            className="sm:col-span-2"
            {...field("image")}
          />
        </div>
        <FormActions submitLabel={product ? "Save Changes" : "Add Product"} onCancel={onClose} />
      </Form>
    </Modal>
  );
}
