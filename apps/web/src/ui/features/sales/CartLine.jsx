import { useDispatch } from "react-redux";
import Badge from "../../components/Badge";
import QuantityStepper from "../../components/QuantityStepper";
import cx from "../../../lib/cx";
import { formatAmount, formatMoney } from "../../../lib/format";
import ProductName from "../inventory/ProductName";
import { lineSelected } from "./cartSlice";
import FlashOverlay from "./FlashOverlay";
import { adjustmentLabel } from "./lineMath";
import useCartActions from "./useCartActions";

export default function CartLine({ line, selected }) {
  const dispatch = useDispatch();
  const { setQuantity } = useCartActions();
  const struck = line.referencePrice !== line.unitPrice ? line.referencePrice : null;

  return (
    <div
      role="row"
      aria-selected={selected}
      onClick={() => dispatch(lineSelected(line.id))}
      className={cx(
        "relative isolate grid animate-rise cursor-pointer grid-cols-[minmax(0,1fr)_auto_84px] items-center gap-x-3 gap-y-1 border-b px-4 py-2.5 [[data-density=large]_&]:py-3.5",
        selected && "bg-accent-soft"
      )}
    >
      <FlashOverlay pulse={line.flash} />
      <ProductName name={line.name} className="text-product [[data-density=large]_&]:text-[calc(16px*var(--fs-product))]" />
      <div className="col-start-2 row-span-2 row-start-1" onClick={(event) => event.stopPropagation()}>
        <QuantityStepper value={line.quantity} label={line.name} onChange={(quantity) => setQuantity(line, quantity)} />
      </div>
      <span className="col-start-3 row-span-2 row-start-1 text-right font-sans text-cart tabular-nums text-text [[data-density=large]_&]:text-[calc(16px*var(--fs-cart))]">
        {formatAmount(line.lineTotal)}
      </span>
      <div className="col-start-1 flex flex-wrap items-center gap-2 font-sans text-caption text-text-muted">
        <span>{formatMoney(line.unitPrice)} each</span>
        {struck && <s>{formatMoney(struck)}</s>}
        {line.discountAmount > 0 && (
          <Badge tone="success" dot={false}>
            {adjustmentLabel(line.discount)}
          </Badge>
        )}
      </div>
    </div>
  );
}
