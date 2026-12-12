import Badge from "../../components/Badge";
import { STOCK_STATUSES, stockStatus } from "./stock";

export default function StockBadge({ product, showCount = false, className }) {
  const { label, tone } = STOCK_STATUSES[stockStatus(product)];
  return (
    <Badge tone={tone} className={className}>
      {label}
      {showCount && ` (${product.quantity})`}
    </Badge>
  );
}
