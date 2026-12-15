import Badge from "../../components/Badge";
import KeyCombo from "../../components/KeyCombo";
import Money from "../../components/Money";
import cx from "../../../lib/cx";
import monogram from "../../../lib/monogram";
import ProductName from "./ProductName";
import { productSize } from "./productSize";
import SizeChip from "./SizeChip";
import { tileStock } from "./stock";

export default function ProductTile({ product, price, query, active = false, shortcut, selected = false, onSelect }) {
  const size = productSize(product.name);
  const stock = tileStock(product);
  return (
    <button
      type="button"
      onClick={(event) => onSelect(product, event)}
      aria-current={active || undefined}
      aria-pressed={selected || undefined}
      className={cx(
        "flex min-w-0 flex-col gap-2 overflow-hidden rounded-md border p-3 text-left shadow-card transition-colors duration-instant hover:border-border-strong contrast:border-border",
        selected ? "bg-accent-soft" : "bg-surface",
        active && "border-focus shadow-[0_0_0_1px_var(--focus)] hover:border-focus",
        product.quantity <= 0 && "opacity-[0.55]"
      )}
    >
      <span className="flex min-h-7 w-full items-center gap-1.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xs border bg-surface-sunken font-sans text-[11px] font-semibold leading-none tracking-[0.02em] text-text-secondary">
          {monogram(product.name)}
        </span>
        {size && <SizeChip className="ml-auto min-w-0 truncate">{size}</SizeChip>}
        {shortcut && <KeyCombo combo={shortcut} className={size ? "ml-1.5" : "ml-auto"} />}
      </span>
      <ProductName name={product.name} query={query} lines={3} className="min-h-[calc(54px*var(--fs-product))] text-product-sm" />
      <span className="mt-auto flex w-full flex-wrap items-center justify-between gap-1.5">
        <Money value={price} className="text-cart" />
        <Badge tone={stock.tone}>{stock.text}</Badge>
      </span>
    </button>
  );
}
