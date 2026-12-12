import { useDispatch } from "react-redux";
import Badge from "../../components/Badge";
import QuantityStepper from "../../components/QuantityStepper";
import cx from "../../lib/cx";
import { formatAmount, formatMoney } from "../../lib/format";
import ProductName from "../inventory/ProductName";
import { lineSelected } from "./cartSlice";
import LineDiscount from "./LineDiscount";
import useCartActions from "./useCartActions";

export default function CartLine({ line, selected }) {
  const dispatch = useDispatch();
  const { setQuantity } = useCartActions();
  const showsRetail = line.unitPrice !== line.retailPrice;

  return (
    <div
      role="row"
      aria-selected={selected}
      onClick={() => dispatch(lineSelected(line.id))}
      className={cx(
        "grid animate-flash cursor-pointer grid-cols-[minmax(0,1fr)_auto_84px] items-center gap-x-3 gap-y-1 border-b px-4 py-2.5",
        selected && "bg-accent-soft"
      )}
    >
      <ProductName name={line.name} className="text-product" />
      <div className="col-start-2 row-span-2 row-start-1">
        <QuantityStepper value={line.quantity} label={line.name} onChange={(quantity) => setQuantity(line, quantity)} />
      </div>
      <span className="col-start-3 row-span-2 row-start-1 text-right font-sans text-cart tabular-nums text-text">{formatAmount(line.lineTotal)}</span>
      <div className="col-start-1 flex flex-wrap items-center gap-2 font-sans text-caption text-text-muted">
        <span>{formatMoney(line.unitPrice)} each</span>
        {showsRetail && <s>{formatMoney(line.retailPrice)}</s>}
        {line.discount > 0 && (
          <Badge tone="success" dot={false}>
            −{line.discount}%
          </Badge>
        )}
      </div>
      {selected && <LineDiscount line={line} />}
    </div>
  );
}
