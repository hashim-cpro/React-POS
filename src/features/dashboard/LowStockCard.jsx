import Card from "../../components/Card";
import CardBody from "../../components/CardBody";
import CardHeader from "../../components/CardHeader";
import CardTitle from "../../components/CardTitle";
import EmptyState from "../../components/EmptyState";
import StockBadge from "../inventory/StockBadge";
import { minStockLevel } from "../inventory/stock";

export default function LowStockCard({ products }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Low Stock Alerts</CardTitle>
      </CardHeader>
      <CardBody>
        <div className="space-y-4">
          {products.map((product) => (
            <div key={product.id} className="flex items-center justify-between p-2 bg-warning/10 rounded-lg">
              <div>
                <p className="font-medium">{product.name}</p>
                <p className="text-sm text-text-secondary">
                  Current: {product.quantity} / Min: {minStockLevel(product)}
                </p>
              </div>
              <StockBadge product={product} className="py-1" />
            </div>
          ))}
          {products.length === 0 && <EmptyState className="py-4">All stock levels are healthy</EmptyState>}
        </div>
      </CardBody>
    </Card>
  );
}
