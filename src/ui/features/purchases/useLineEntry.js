import { useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import useListCursor from "../../hooks/useListCursor";
import useShortcut from "../../hooks/useShortcut";
import evaluateArithmetic from "../../../lib/arithmetic";
import { suggestedPrices } from "../../../lib/pricing";
import searchRecords from "../../../lib/search";
import { selectProducts } from "../inventory/inventorySlice";
import { PRODUCT_SEARCH_FIELDS } from "../inventory/productFilters";
import { lineFromProduct } from "./purchaseBill";

const EMPTY = { product: null, query: "", quantity: "", cost: "", sellPrice: "" };
const MATCH_LIMIT = 5;

const isCode = (product, query) => [product.barcode, product.sku].some((code) => code && String(code).toLowerCase() === query.toLowerCase());

const withEntry = (product) => ({
  product,
  query: product.name,
  cost: product.cost === null || product.cost === undefined ? "" : String(product.cost),
  sellPrice: product.sellPrice === null || product.sellPrice === undefined ? "" : String(product.sellPrice),
});

export default function useLineEntry({ onAdd }) {
  const products = useSelector(selectProducts);
  const productRef = useRef(null);
  const quantityRef = useRef(null);
  const costRef = useRef(null);
  const [entry, setEntry] = useState(EMPTY);
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState(null);
  const query = entry.query.trim();
  const searching = Boolean(query) && !entry.product;

  const matches = useMemo(
    () => (searching ? searchRecords(products, query, [...PRODUCT_SEARCH_FIELDS, "barcode"]).slice(0, MATCH_LIMIT) : []),
    [products, query, searching]
  );
  const options = searching ? [...matches, null] : [];
  const { cursor, setCursor, move } = useListCursor(options.length);
  const showList = open && options.length > 0;

  const reset = () => {
    setEntry(EMPTY);
    setProblem(null);
    productRef.current?.focus();
  };

  const choose = (product) => {
    setEntry({ ...entry, ...withEntry(lineFromProduct(product)) });
    setOpen(false);
  };

  const createNew = () => {
    if (!searching) return;
    setEntry({ ...entry, ...withEntry({ productId: null, name: query, isNew: true, lastCost: null, cost: null, sellPrice: null }) });
    setOpen(false);
    quantityRef.current?.focus();
  };

  const pick = (index) => {
    if (!options[index]) {
      createNew();
      return;
    }
    choose(options[index]);
    quantityRef.current?.focus();
  };

  const commit = () => {
    if (!entry.product) {
      if (showList) pick(cursor);
      else productRef.current?.focus();
      return;
    }
    const quantity = entry.quantity.trim() ? evaluateArithmetic(entry.quantity) : 1;
    const cost = evaluateArithmetic(entry.cost);
    if (!(quantity > 0)) {
      setProblem("quantity");
      quantityRef.current?.focus();
      return;
    }
    if (cost === null || cost < 0) {
      setProblem("cost");
      costRef.current?.focus();
      return;
    }
    const sellPrice = evaluateArithmetic(entry.sellPrice) ?? suggestedPrices(cost).retail;
    onAdd({ ...entry.product, quantity, cost, sellPrice });
    reset();
  };

  const scan = () => {
    const product = products.find((candidate) => isCode(candidate, query));
    if (!product) return false;
    onAdd(lineFromProduct(product, { quantity: 1 }));
    reset();
    return true;
  };

  const handleProductKey = (event) => {
    if (showList && move(event)) return;
    if (event.key === "Escape" && entry.query) {
      event.preventDefault();
      setEntry(EMPTY);
    }
    if (event.key === "Tab" && !event.shiftKey && showList && options[cursor]) choose(options[cursor]);
    if (event.key !== "Enter" || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (searching && scan()) return;
    if (showList) pick(cursor);
    else if (entry.product) quantityRef.current?.focus();
  };

  useShortcut(shortcuts.createProduct, createNew, { enabled: searching });

  const change = (patch) => {
    setProblem(null);
    setEntry({ ...entry, ...patch });
  };

  const typeProduct = (value) => {
    change({ product: null, query: value });
    setCursor(0);
    setOpen(true);
  };

  return {
    entry,
    query,
    matches,
    options,
    cursor,
    setCursor,
    showList,
    problem,
    productRef,
    quantityRef,
    costRef,
    change,
    typeProduct,
    setOpen,
    pick,
    commit,
    handleProductKey,
  };
}
