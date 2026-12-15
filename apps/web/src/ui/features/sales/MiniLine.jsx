import { formatAmount } from "../../../lib/format";

export default function MiniLine({ item }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 border-t py-2">
      <span className="font-text text-product-sm text-text">{item.name}</span>
      <span className="col-start-2 row-span-2 row-start-1 self-center font-sans text-[calc(13px*var(--fs-cart))] font-semibold tabular-nums text-text">
        {formatAmount(item.lineTotal)}
      </span>
      <span className="font-sans text-caption tabular-nums text-text-muted">
        {Math.abs(item.quantity)} × {formatAmount(item.unitPrice)}
      </span>
    </div>
  );
}
