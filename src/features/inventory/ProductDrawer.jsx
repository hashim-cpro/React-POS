import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Alert from "../../components/Alert";
import Dialog from "../../components/Dialog";
import SuggestField from "../../components/SuggestField";
import TextArea from "../../components/TextArea";
import TextField from "../../components/TextField";
import { appConfig } from "../../app/config";
import useForm from "../../hooks/useForm";
import useToast from "../../hooks/useToast";
import { unique } from "../../lib/math";
import { priceErrors, suggestedPrices } from "../../lib/pricing";
import { productAdded, productUpdated, selectProducts } from "./inventorySlice";
import generateSku from "./sku";
import StockBadge from "./StockBadge";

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

const toProduct = (values) => ({ ...values, ...Object.fromEntries(NUMBER_FIELDS.map((key) => [key, Number(values[key])])) });

const isDuplicate = (products, candidate, editingId) =>
  products.some(
    (product) =>
      product.id !== editingId &&
      product.name.toLowerCase() === candidate.name.toLowerCase() &&
      product.category.toLowerCase() === candidate.category.toLowerCase()
  );

const MONEY = { type: "number", min: "0", step: "0.01", numeric: true, prefix: appConfig.currencySymbol, required: true };
const COUNT = { type: "number", min: "0", step: "1", numeric: true, required: true };

export default function ProductDrawer({ product, onClose }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const products = useSelector(selectProducts);
  const categories = useMemo(() => unique(products.map((entry) => entry.category)), [products]);
  const { values, field } = useForm(toFormValues(product));
  const [errors, setErrors] = useState([]);
  const suggested = suggestedPrices(Number(values.purchaseRate) || 0);

  const submit = () => {
    const candidate = toProduct(values);
    const problems = isDuplicate(products, candidate, product?.id)
      ? [`"${candidate.name}" already exists in ${candidate.category}.`]
      : priceErrors(candidate);
    setErrors(problems);
    if (problems.length) return;
    dispatch(
      product
        ? productUpdated({ ...candidate, id: product.id })
        : productAdded({ ...candidate, sku: generateSku(candidate.category, products) })
    );
    showToast({ message: `${product ? "Saved" : "Added"} ${candidate.name}` });
    onClose();
  };

  return (
    <Dialog
      title={product ? product.name : "New product"}
      description={product?.sku}
      placement="side"
      size="md"
      onClose={onClose}
      onSubmit={submit}
      submitLabel={product ? "Save product" : "Add product"}
    >
      {product && (
        <div>
          <StockBadge product={product} quiet />
        </div>
      )}
      {errors.length > 0 && (
        <Alert>
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </Alert>
      )}
      <TextField label="Name" required hint="Put the size at the end, like 5kg or 750ml." {...field("name")} />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Cost" {...MONEY} {...field("purchaseRate")} />
        <TextField label="Price" hint={suggested.retail ? `Suggested ${suggested.retail}` : undefined} {...MONEY} {...field("retailPrice")} />
        <TextField label="Wholesale price" hint={suggested.wholesale ? `Suggested ${suggested.wholesale}` : undefined} {...MONEY} {...field("wholesalePrice")} />
        <TextField label="Wholesale from qty" {...COUNT} min="1" {...field("minWholesaleQty")} />
        <TextField label="In stock" {...COUNT} {...field("quantity")} />
        <TextField label="Reorder at" {...COUNT} {...field("minStockLevel")} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <SuggestField label="Category" suggestions={categories} required {...field("category")} />
        <TextField label="Location" placeholder="Shelf, aisle…" {...field("location")} />
      </div>
      <TextField label="Description" as={TextArea} {...field("description")} />
      <TextField label="Picture link" type="url" placeholder="https://" {...field("image")} />
    </Dialog>
  );
}
