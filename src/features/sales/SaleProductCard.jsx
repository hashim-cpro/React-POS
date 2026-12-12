import { useDispatch, useSelector } from "react-redux";
import { ShoppingCartIcon } from "@heroicons/react/24/outline";
import Barcode from "../../components/Barcode";
import Button from "../../components/Button";
import Text from "../../components/Text";
import { formatCurrency } from "../../lib/format";
import { unitPrice } from "../../lib/pricing";
import ProductCard from "../inventory/ProductCard";
import StockBadge from "../inventory/StockBadge";
import { addToCart, selectBillType } from "./cartSlice";

export default function SaleProductCard({ product }) {
  const dispatch = useDispatch();
  const billType = useSelector(selectBillType);
  const soldOut = product.quantity <= 0;

  return (
    <ProductCard
      product={product}
      subtitle={product.description || "No description available"}
      action={
        <Button block icon={ShoppingCartIcon} disabled={soldOut} onClick={() => dispatch(addToCart(product))}>
          {soldOut ? "Out of Stock" : "Add to Cart"}
        </Button>
      }
    >
      <div className="flex items-center justify-between">
        <Text variant="title">{formatCurrency(unitPrice(product, billType))}</Text>
        <StockBadge product={product} showCount />
      </div>
      {product.sku && <Barcode value={product.sku} />}
    </ProductCard>
  );
}
