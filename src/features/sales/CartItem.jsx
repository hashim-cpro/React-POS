import { useDispatch } from "react-redux";
import { TrashIcon } from "@heroicons/react/24/outline";
import QuantityStepper from "../../components/QuantityStepper";
import { formatAmount, formatMoney } from "../../lib/format";
import { marginPercent, maxDiscountPercent } from "../../lib/pricing";
import { changeQuantity, discountChanged, removeFromCart } from "./cartSlice";
import DiscountInput from "./DiscountInput";

export default function CartItem({ line }) {
  const dispatch = useDispatch();

  const setQuantity = (quantity) => {
    if (!dispatch(changeQuantity(line, quantity))) alert("Not enough stock available");
  };

  return (
    <div className="p-3 border border-border-color rounded bg-bg-secondary">
      <div className="flex justify-between mb-2">
        <div className="flex-1">
          <p className="font-medium text-text-primary">{line.name}</p>
          <p className="text-sm text-text-secondary">
            {formatMoney(line.unitPrice)} x {line.quantity}
          </p>
          {line.discount > 0 && (
            <p className="text-sm text-success">
              Discount: {line.discount}% ({formatMoney(line.unitPrice - line.finalPrice)})
            </p>
          )}
          <p className="text-xs text-text-tertiary">Profit Margin: {formatAmount(marginPercent(line.finalPrice, line.purchaseRate))}%</p>
        </div>
        <div className="flex items-start space-x-2">
          <QuantityStepper value={line.quantity} onChange={setQuantity} />
          <button type="button" className="p-1 text-error hover:bg-error/10 rounded" onClick={() => dispatch(removeFromCart(line))}>
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-2">
        <DiscountInput
          value={line.discount}
          max={maxDiscountPercent(line.unitPrice, line.purchaseRate)}
          onChange={(discount) => dispatch(discountChanged({ id: line.id, discount }))}
        />
      </div>
    </div>
  );
}
