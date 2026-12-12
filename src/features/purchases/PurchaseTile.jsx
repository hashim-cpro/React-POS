import Button from "../../components/Button";
import ProductImage from "../../components/ProductImage";

export default function PurchaseTile({ product, onPurchase }) {
  return (
    <div className="bg-bg-tertiary rounded-lg p-4">
      <div className="flex items-center space-x-4">
        <ProductImage product={product} fallback="https://via.placeholder.com/100" className="w-20 h-20 object-cover rounded" />
        <div className="flex-1">
          <h3 className="font-semibold">{product.name}</h3>
          <p className="text-sm text-text-secondary">SKU: {product.sku}</p>
          <p className="text-sm text-text-secondary">Current Stock: {product.quantity}</p>
          <Button className="mt-2" onClick={() => onPurchase(product)}>
            Purchase Stock
          </Button>
        </div>
      </div>
    </div>
  );
}
