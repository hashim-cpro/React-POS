import Money from "../../components/Money";
import cx from "../../lib/cx";
import monogram from "../../lib/monogram";
import ProductName from "./ProductName";
import { productSize } from "./productSize";
import SizeChip from "./SizeChip";
import StockBadge from "./StockBadge";

export default function ProductTile({ product, price, query, active = false, onSelect }) {
  const size = productSize(product.name);
  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      aria-current={active || undefined}
      className={cx(
        "flex min-h-[148px] min-w-0 flex-col gap-2 overflow-hidden rounded-md border bg-surface p-3 text-left shadow-card transition-colors duration-instant hover:border-border-strong contrast:border-border",
        active && "border-focus shadow-[0_0_0_1px_var(--focus)] hover:border-focus",
        product.quantity <= 0 && "opacity-[0.55]"
      )}
    >
      <span className="flex min-h-7 w-full items-center gap-1.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xs border bg-surface-sunken font-sans text-kbd text-text-secondary">
          {monogram(product.name)}
        </span>
        {size && <SizeChip className="ml-auto min-w-0 truncate">{size}</SizeChip>}
      </span>
      <ProductName name={product.name} query={query} lines={3} className="min-h-[calc(54px*var(--fs-product))] text-product-sm" />
      <span className="mt-auto flex w-full flex-wrap items-center justify-between gap-1.5">
        <Money value={price} className="text-cart" />
        <StockBadge product={product} quiet />
      </span>
    </button>
  );
}
