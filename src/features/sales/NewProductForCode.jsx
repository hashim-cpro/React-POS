import { useEffect } from "react";
import ProductDrawer from "../inventory/ProductDrawer";
import setFieldValue from "./setFieldValue";

const findLabelledField = (label) =>
  [...document.querySelectorAll("[role='dialog'] label")].find((element) => element.textContent.trim() === label)?.control ?? null;

export default function NewProductForCode({ code, onClose }) {
  useEffect(() => {
    const field = findLabelledField("Barcode");
    if (field) setFieldValue(field, code);
  }, [code]);

  return <ProductDrawer product={null} onClose={onClose} />;
}
