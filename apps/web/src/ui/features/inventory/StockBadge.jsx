import Badge from "../../components/Badge";
import { STOCK_STATUSES, stockStatus } from "./stock";

export default function StockBadge({ product, quiet = false }) {
  const status = stockStatus(product);
  if (quiet && status === "inStock") {
    return <span className="whitespace-nowrap font-sans text-caption text-text-muted">{product.quantity} in stock</span>;
  }
  const { label, tone } = STOCK_STATUSES[status];
  return <Badge tone={tone}>{status === "outOfStock" ? label : `${label} · ${product.quantity}`}</Badge>;
}
