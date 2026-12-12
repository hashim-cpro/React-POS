import { useDispatch, useSelector } from "react-redux";
import Barcode from "../../components/Barcode";
import Button from "../../components/Button";
import Card from "../../components/Card";
import ProductImage from "../../components/ProductImage";
import { formatMoney } from "../../lib/format";
import { unitPrice } from "../../lib/pricing";
import { addToCart, selectBillType } from "./cartSlice";

export default function SaleProductCard({ product }) {
  const dispatch = useDispatch();
  const billType = useSelector(selectBillType);
  const soldOut = product.quantity === 0;

  return (
    <Card className="p-4">
      <div className="aspect-w-1 aspect-h-1 mb-4">
        <ProductImage product={product} fallback="https://via.placeholder.com/150" className="object-cover rounded-lg" />
      </div>
      <h3 className="text-lg font-semibold">{product.name}</h3>
      <p className="text-text-secondary text-sm mb-2">{product.description || "No description available"}</p>
      <div className="flex justify-between items-center mb-2">
        <span className="text-lg font-bold">{formatMoney(unitPrice(product, billType))}</span>
        <span className={`text-sm ${product.quantity > 0 ? "text-success" : "text-error"}`}>Stock: {product.quantity}</span>
      </div>
      <div className="mb-3">
        <Barcode value={product.sku} />
      </div>
      <Button className="w-full" onClick={() => dispatch(addToCart(product))} disabled={soldOut}>
        {soldOut ? "Out of Stock" : "Add to Cart"}
      </Button>
    </Card>
  );
}
