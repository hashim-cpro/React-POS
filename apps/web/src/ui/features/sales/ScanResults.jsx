import { shortcuts } from "../../app/shortcuts";
import KeyCombo from "../../components/KeyCombo";
import Money from "../../components/Money";
import cx from "../../../lib/cx";
import ProductName from "../inventory/ProductName";
import { productSize } from "../inventory/productSize";
import SizeChip from "../inventory/SizeChip";
import StockCount from "./StockCount";

const codes = (product) => [product.sku, product.barcode].filter(Boolean).join(" · ");

export default function ScanResults({ id, products, cursor, query, priceOf, onPick, onHover }) {
  return (
    <div
      id={id}
      role="listbox"
      aria-label="Matching products"
      className="absolute inset-x-0 top-[calc(100%+6px)] z-popover max-h-[min(420px,60dvh)] overflow-y-auto rounded-md border bg-surface-raised p-1.5 shadow-popover"
    >
      {products.map((product, index) => {
        const size = productSize(product.name);
        const active = index === cursor;
        return (
          <div
            key={product.id}
            id={`${id}-${index}`}
            role="option"
            aria-selected={active}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onPick(product)}
            onMouseEnter={() => onHover(index)}
            className={cx("flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-2.5 py-1.5 text-text", active && "bg-accent-soft")}
          >
            <span className="flex min-w-0 flex-1 flex-col">
              <ProductName name={product.name} query={query} lines={2} className="text-product" />
              {codes(product) && <span className="font-mono text-caption text-text-muted">{codes(product)}</span>}
            </span>
            {size && <SizeChip>{size}</SizeChip>}
            <StockCount product={product} />
            <Money value={priceOf(product)} symbolClassName="" className="w-16 text-right text-label font-medium text-text" />
            {active ? <KeyCombo combo={shortcuts.submit} className="w-7 justify-end" /> : <span className="w-7 touch:hidden" aria-hidden="true" />}
          </div>
        );
      })}
    </div>
  );
}
