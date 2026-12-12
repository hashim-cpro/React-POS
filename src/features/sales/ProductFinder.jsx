import { forwardRef, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { QrCodeIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import KeyCombo from "../../components/KeyCombo";
import SearchField from "../../components/SearchField";
import { unitPrice } from "../../lib/pricing";
import searchRecords from "../../lib/search";
import { selectProducts } from "../inventory/inventorySlice";
import ProductGrid from "../inventory/ProductGrid";
import ProductTile from "../inventory/ProductTile";
import { selectBillType, selectCartLines, selectSelectedLineId } from "./cartSlice";
import parseEntry from "./parseEntry";
import useCartActions from "./useCartActions";

const SEARCH_FIELDS = ["name", "sku"];

const HINTS = [
  { combo: "3*", label: "quantity" },
  { combo: "10%", label: "discount" },
  { combo: shortcuts.nextLine, label: "pick line" },
  { combo: shortcuts.primaryAction, label: "charge" },
];

const ProductFinder = forwardRef(function ProductFinder({ onAdded }, searchRef) {
  const products = useSelector(selectProducts);
  const billType = useSelector(selectBillType);
  const lines = useSelector(selectCartLines);
  const selectedId = useSelector(selectSelectedLineId);
  const { addProduct, removeLine, setQuantity, setDiscount } = useCartActions();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const entry = parseEntry(query);
  const matches = useMemo(() => searchRecords(products, entry.text, SEARCH_FIELDS), [products, entry.text]);
  const selectedLine = lines.find((line) => line.id === selectedId);

  const reset = () => {
    setQuery("");
    setCursor(0);
  };

  const add = (product, quantity = 1) => {
    if (addProduct(product, quantity)) onAdded();
    reset();
    searchRef.current?.focus();
  };

  const submit = () => {
    if (entry.discount !== undefined) {
      if (selectedLine) setDiscount(selectedLine, entry.discount);
      reset();
      return;
    }
    const exact = products.find((product) => product.sku && product.sku.toLowerCase() === entry.text.toLowerCase());
    const target = exact ?? (entry.text ? matches[cursor] : undefined);
    if (target) add(target, entry.quantity);
  };

  const emptyFieldKeys = {
    "+": () => selectedLine && setQuantity(selectedLine, selectedLine.quantity + 1),
    "-": () => selectedLine && setQuantity(selectedLine, selectedLine.quantity - 1),
    Delete: () => selectedLine && removeLine(selectedLine.id),
  };

  const handleKeyDown = (event) => {
    if (event.ctrlKey || event.metaKey) return;
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setCursor((current) => Math.min(Math.max(0, current + (event.key === "ArrowDown" ? 1 : -1)), Math.max(0, matches.length - 1)));
    } else if (event.key === "Escape" && query) {
      event.stopPropagation();
      reset();
    } else if (!query && emptyFieldKeys[event.key]) {
      event.preventDefault();
      emptyFieldKeys[event.key]();
    }
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-col gap-3 max-lg:pb-20">
      <SearchField
        ref={searchRef}
        size="lg"
        icon={QrCodeIcon}
        placeholder="Scan a barcode or type a product name"
        aria-label="Scan or search products"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setCursor(0);
        }}
        onKeyDown={handleKeyDown}
      />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="font-sans text-title-3 text-text">{entry.text ? `${matches.length} found` : "Products"}</h2>
        <p className="ml-auto hidden flex-wrap items-center gap-x-3 gap-y-1 font-sans text-caption text-text-muted lg:flex touch:hidden">
          {HINTS.map(({ combo, label }) => (
            <span key={label} className="inline-flex items-center gap-1.5">
              <KeyCombo combo={combo} />
              {label}
            </span>
          ))}
        </p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-0.5">
        <ProductGrid
          products={matches}
          emptyMessage={entry.text ? `Nothing matches “${entry.text}”.` : "Add products in Inventory to start selling."}
          renderTile={(product, index) => (
            <ProductTile
              key={product.id}
              product={product}
              price={unitPrice(product, billType)}
              query={entry.text}
              active={Boolean(entry.text) && index === cursor}
              onSelect={(picked) => add(picked, entry.quantity)}
            />
          )}
        />
      </div>
    </div>
  );
});

export default ProductFinder;

