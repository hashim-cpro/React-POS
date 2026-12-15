import { forwardRef, useId, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import Field from "../../components/Field";
import Input from "../../components/Input";
import cx from "../../../lib/cx";
import { formatMoney } from "../../../lib/format";
import searchRecords from "../../../lib/search";
import { selectProducts } from "./inventorySlice";
import { PRODUCT_SEARCH_FIELDS } from "./productFilters";
import ProductName from "./ProductName";
import StockBadge from "./StockBadge";

const RESULT_LIMIT = 6;

const ProductPicker = forwardRef(function ProductPicker({ label, product, onPick, className }, ref) {
  const products = useSelector(selectProducts);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [open, setOpen] = useState(false);
  const results = useMemo(() => searchRecords(products, query, PRODUCT_SEARCH_FIELDS).slice(0, RESULT_LIMIT), [products, query]);
  const showResults = open && query && !product;

  const pick = (picked) => {
    onPick(picked);
    setQuery("");
    setOpen(false);
  };

  const handleKeyDown = (event) => {
    if (product && event.key === "Backspace") onPick(null);
    if (!showResults) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setCursor((current) => Math.min(Math.max(0, current + (event.key === "ArrowDown" ? 1 : -1)), results.length - 1));
    } else if (event.key === "Enter" && results[cursor]) {
      event.preventDefault();
      event.stopPropagation();
      pick(results[cursor]);
    }
  };

  return (
    <Field label={label} className={cx("relative", className)}>
      <Input
        ref={ref}
        icon={MagnifyingGlassIcon}
        role="combobox"
        aria-expanded={Boolean(showResults)}
        aria-controls={listId}
        aria-label={label}
        placeholder="Search or scan a product"
        value={product ? product.name : query}
        onChange={(event) => {
          if (product) onPick(null);
          setQuery(event.target.value);
          setCursor(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
      />
      {showResults && (
        <ul id={listId} role="listbox" className="absolute left-0 right-0 top-full z-popover mt-1 rounded-md border bg-surface-raised p-1.5 shadow-popover">
          {results.map((result, index) => (
            <li
              key={result.id}
              role="option"
              aria-selected={index === cursor}
              onMouseDown={(event) => {
                event.preventDefault();
                pick(result);
              }}
              className={cx("flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-2.5 py-1.5", index === cursor && "bg-accent-soft")}
            >
              <ProductName name={result.name} query={query} className="min-w-0 flex-1 text-product" />
              <StockBadge product={result} quiet />
              <span className="font-sans text-label-sm text-text">{formatMoney(result.purchaseRate)}</span>
            </li>
          ))}
          {results.length === 0 && <li className="px-2.5 py-2 font-sans text-body-sm text-text-muted">No product matches “{query}”. Add it in Inventory first.</li>}
        </ul>
      )}
    </Field>
  );
});

export default ProductPicker;
