import Badge from "../../components/Badge";
import { stockStatus } from "../inventory/stock";

const LABELS = {
  inStock: (quantity) => quantity,
  lowStock: (quantity) => `${quantity} left`,
  outOfStock: () => "Out",
};

const TONES = { inStock: "success", lowStock: "warning", outOfStock: "danger" };

export default function StockCount({ product }) {
  const status = stockStatus(product);
  return <Badge tone={TONES[status]}>{LABELS[status](product.quantity)}</Badge>;
}
