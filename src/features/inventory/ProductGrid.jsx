import Button from "../../components/Button";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import ProductImage from "../../components/ProductImage";
import { formatMoney } from "../../lib/format";
import { minStockLevel, needsRestock } from "./stock";
import StockBadge from "./StockBadge";

const PRICE_ROWS = [
  { label: "Retail:", key: "retailPrice" },
  { label: "Wholesale:", key: "wholesalePrice" },
  { label: "Purchase:", key: "purchaseRate" },
];

export default function ProductGrid({ products, onEdit }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {products.map((product) => (
        <Card key={product.id} className="overflow-hidden">
          <div className="aspect-w-3 aspect-h-2">
            <ProductImage product={product} fallback="https://via.placeholder.com/300" className="w-full h-48 object-cover" />
          </div>
          <div className="p-4">
            <h3 className="text-lg font-semibold">{product.name}</h3>
            <p className="text-sm text-text-secondary">{product.category}</p>
            <div className="mt-2 space-y-1">
              {PRICE_ROWS.map(({ label, key }) => (
                <div key={key} className="flex justify-between items-center">
                  <span className="text-sm text-text-secondary">{label}</span>
                  <span className="font-medium">{formatMoney(product[key] || 0)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between items-center">
              <StockBadge product={product} showCount className="leading-5" />
            </div>
            <p className="text-sm text-text-secondary mt-2">SKU: {product.sku}</p>
            {needsRestock(product) && (
              <p className="text-sm text-warning mt-1">Below minimum stock level ({minStockLevel(product)})</p>
            )}
            <div className="mt-4">
              <Button variant="secondary" className="w-full" onClick={() => onEdit(product)}>
                Edit
              </Button>
            </div>
          </div>
        </Card>
      ))}
      {products.length === 0 && (
        <EmptyState as="div" className="col-span-full py-8">
          No products found
        </EmptyState>
      )}
    </div>
  );
}
