import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import Text from "../../components/Text";
import StockBadge from "../inventory/StockBadge";
import { minStockLevel } from "../inventory/stock";

export default function LowStockCard({ products }) {
  return (
    <Card title="Low Stock Alerts">
      <div className="space-y-3">
        {products.map((product) => (
          <div key={product.id} className="flex items-center justify-between gap-3 rounded-card bg-warning/10 p-3">
            <div>
              <Text className="font-medium">{product.name}</Text>
              <Text variant="muted">
                Current: {product.quantity} / Min: {minStockLevel(product)}
              </Text>
            </div>
            <StockBadge product={product} />
          </div>
        ))}
        {products.length === 0 && <EmptyState>All stock levels are healthy</EmptyState>}
      </div>
    </Card>
  );
}
