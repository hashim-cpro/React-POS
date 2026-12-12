import { useId } from "react";
import Input from "../../components/Input";
import { formatPercent } from "../../lib/format";
import { maxDiscountPercent } from "../../lib/pricing";
import useCartActions from "./useCartActions";

export default function LineDiscount({ line }) {
  const id = useId();
  const { setDiscount } = useCartActions();
  const max = Math.floor(maxDiscountPercent(line.unitPrice, line.purchaseRate));

  return (
    <div className="col-span-3 flex items-center gap-2 pt-1" onClick={(event) => event.stopPropagation()}>
      <label htmlFor={id} className="font-sans text-caption text-text-secondary">
        Discount
      </label>
      <Input
        id={id}
        size="sm"
        type="number"
        min="0"
        max={max}
        numeric
        suffix={<span className="font-sans text-label-sm text-text-muted">%</span>}
        className="w-24"
        value={line.discount || ""}
        placeholder="0"
        onChange={(event) => setDiscount(line, parseFloat(event.target.value))}
      />
      <span className="font-sans text-caption text-text-muted">up to {formatPercent(max)}</span>
    </div>
  );
}
