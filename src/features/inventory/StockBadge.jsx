import Badge from "../../components/Badge";
import { STOCK_STATUSES, stockStatus } from "./stock";

export default function StockBadge({ product, showCount = false }) {
  const { label, tone } = STOCK_STATUSES[stockStatus(product)];
  return (
    <Badge tone={tone}>
      {label}
      {showCount && ` (${product.quantity})`}
    </Badge>
  );
}
