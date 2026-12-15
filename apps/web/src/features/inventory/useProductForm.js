import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import useForm from "../../hooks/useForm";
import useToast from "../../hooks/useToast";
import { unique } from "../../lib/math";
import { priceErrors, suggestedPrices } from "../../lib/pricing";
import { productAdded, productUpdated } from "../../data/inventory/commands";
import { selectProducts } from "./inventorySlice";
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
  barcode: "",
  description: "",
  image: "",
};

const NUMBER_FIELDS = ["purchaseRate", "retailPrice", "wholesalePrice", "minWholesaleQty", "quantity", "minStockLevel"];

const toFormValues = (product) =>
  product ? { ...EMPTY_PRODUCT, ...product, ...Object.fromEntries(NUMBER_FIELDS.map((key) => [key, String(product[key] ?? "")])) } : EMPTY_PRODUCT;

const toProduct = (values) => ({ ...values, ...Object.fromEntries(NUMBER_FIELDS.map((key) => [key, Number(values[key])])) });

const isDuplicate = (products, candidate, editingId) =>
  products.some(
    (product) =>
      product.id !== editingId &&
      product.name.toLowerCase() === candidate.name.toLowerCase() &&
      product.category.toLowerCase() === candidate.category.toLowerCase()
  );

export default function useProductForm(product, onDone) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const products = useSelector(selectProducts);
  const categories = useMemo(() => unique(products.map((entry) => entry.category)), [products]);
  const { values, field, setValue } = useForm(toFormValues(product));
  const [custom, setCustom] = useState(product?.custom ?? {});
  const [errors, setErrors] = useState([]);

  const submit = () => {
    const candidate = { ...toProduct(values), custom };
    const problems = isDuplicate(products, candidate, product?.id) ? [`"${candidate.name}" already exists in ${candidate.category}.`] : priceErrors(candidate);
    setErrors(problems);
    if (problems.length) return;
    dispatch(product ? productUpdated({ ...candidate, id: product.id }) : productAdded({ ...candidate, sku: candidate.sku || generateSku(candidate.category, products) }));
    showToast({ message: `${product ? "Saved" : "Added"} ${candidate.name}` });
    onDone();
  };

  const setCustomValue = (id, value) => setCustom((current) => ({ ...current, [id]: value }));

  return { values, field, setValue, custom, setCustomValue, errors, categories, suggested: suggestedPrices(Number(values.purchaseRate) || 0), submit };
}
