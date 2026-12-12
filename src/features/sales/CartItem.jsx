import { useDispatch } from "react-redux";
import { TrashIcon } from "@heroicons/react/24/outline";
import FormField from "../../components/FormField";
import IconButton from "../../components/IconButton";
import QuantityStepper from "../../components/QuantityStepper";
import Text from "../../components/Text";
import { formatCurrency, formatPercent } from "../../lib/format";
import { marginPercent, maxDiscountPercent } from "../../lib/pricing";
import { changeQuantity, discountChanged, removeFromCart } from "./cartSlice";

export default function CartItem({ line }) {
  const dispatch = useDispatch();
  const maxDiscount = maxDiscountPercent(line.unitPrice, line.purchaseRate);

  const setDiscount = (value) =>
    dispatch(discountChanged({ id: line.id, discount: Math.min(Math.max(0, Number(value) || 0), maxDiscount) }));

  return (
    <div className="space-y-3 rounded-card border border-border p-3">
      <div className="flex justify-between gap-2">
        <div className="min-w-0">
          <Text className="truncate font-medium">{line.name}</Text>
          <Text variant="muted">
            {formatCurrency(line.unitPrice)} × {line.quantity}
          </Text>
          {line.discount > 0 && (
            <Text variant="muted" className="text-success">
              Discount {formatPercent(line.discount)} (−{formatCurrency(line.unitPrice - line.finalPrice)})
            </Text>
          )}
          <Text variant="caption">
            Margin {formatPercent(marginPercent(line.finalPrice, line.purchaseRate))} · Max discount{" "}
            {formatPercent(maxDiscount)}
          </Text>
        </div>
        <IconButton icon={TrashIcon} label="Remove item" variant="ghost-danger" onClick={() => dispatch(removeFromCart(line))} />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <QuantityStepper value={line.quantity} onChange={(quantity) => dispatch(changeQuantity(line, quantity))} />
        <FormField
          label="Discount %"
          type="number"
          min="0"
          max={maxDiscount}
          step="0.1"
          value={line.discount}
          onChange={(event) => setDiscount(event.target.value)}
          className="w-24 shrink-0"
        />
      </div>
    </div>
  );
}
