import { useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import searchRecords from "../../../lib/search";
import { selectProducts } from "../inventory/inventorySlice";
import { scannerSeen, selectCart, selectSelectedLine } from "./cartSlice";
import focusField from "./focusField";
import parseEntry from "./parseEntry";
import { findByCode } from "./productLookup";
import { listPrice } from "./priceLists";
import useCartActions from "./useCartActions";
import useScanner from "./useScanner";

const SEARCH_FIELDS = ["name", "sku", "barcode"];
const RESULT_LIMIT = 8;
const LOOKS_LIKE_CODE = /^[0-9A-Za-z-]{6,}$/;
const MINUS_UNDO_MS = 1500;

export default function useSaleEntry({ inputRef, onAdded, onUnknownCode, enabled = true }) {
  const dispatch = useDispatch();
  const products = useSelector(selectProducts);
  const { billType, priceList } = useSelector(selectCart);
  const selectedLine = useSelector(selectSelectedLine);
  const actions = useCartActions();
  const [query, setQueryState] = useState("");
  const [cursor, setCursor] = useState(0);
  const minusRef = useRef(null);
  const entry = parseEntry(query);
  const results = useMemo(
    () => (entry.text ? searchRecords(products, entry.text, SEARCH_FIELDS).slice(0, RESULT_LIMIT) : []),
    [products, entry.text]
  );

  const setQuery = (value) => {
    minusRef.current = null;
    setQueryState(value);
    setCursor(0);
  };

  const continuesMinus = (event) => {
    const minus = minusRef.current;
    return Boolean(minus && !query && selectedLine?.id === minus.id && /^\d$/.test(event.key) && Date.now() - minus.at < MINUS_UNDO_MS);
  };

  const reset = () => {
    setQueryState("");
    setCursor(0);
    focusField(inputRef);
  };

  const add = (product, quantity) => {
    actions.addProduct(product, quantity);
    reset();
    onAdded?.(product);
  };

  const addCode = (code, quantity) => {
    const product = findByCode(products, code);
    if (product) add(product, quantity);
    else {
      reset();
      onUnknownCode(code);
    }
  };

  const runCommand = () => {
    const adjustment = { kind: entry.command, value: entry.value };
    if (entry.command === "price") {
      if (selectedLine) actions.setPrice(selectedLine, entry.value);
    } else if (selectedLine) actions.discountLine(selectedLine, adjustment);
    else actions.discountBill(adjustment);
    reset();
  };

  const submit = () => {
    if (entry.command) return runCommand();
    if (!entry.text) return undefined;
    if (findByCode(products, entry.text)) return addCode(entry.text, entry.quantity);
    if (results[cursor]) return add(results[cursor], entry.quantity);
    return LOOKS_LIKE_CODE.test(entry.text) && /\d/.test(entry.text) ? addCode(entry.text, entry.quantity) : undefined;
  };

  const emptyFieldKeys = {
    "+": () => actions.setQuantity(selectedLine, selectedLine.quantity + 1),
    "-": () => {
      actions.setQuantity(selectedLine, selectedLine.quantity - 1);
      minusRef.current = selectedLine.quantity > 1 ? { id: selectedLine.id, quantity: selectedLine.quantity, at: Date.now() } : null;
    },
    Delete: () => actions.removeLine(selectedLine.id),
  };

  const onKeyDown = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
    } else if (step && results.length) {
      event.preventDefault();
      setCursor((current) => (current + step + results.length) % results.length);
    } else if (event.key === "Escape" && query) {
      event.stopPropagation();
      event.preventDefault();
      reset();
    } else if (continuesMinus(event)) {
      event.preventDefault();
      actions.setQuantity(selectedLine, minusRef.current.quantity);
      setQuery(`-${event.key}`);
    } else if (!query && selectedLine && emptyFieldKeys[event.key]) {
      event.preventDefault();
      emptyFieldKeys[event.key]();
    }
  };

  const scan = (code) => {
    dispatch(scannerSeen());
    addCode(code, parseEntry(inputRef.current?.value ?? "").quantity);
  };

  useScanner(scan, enabled);

  return {
    query,
    setQuery,
    cursor,
    setCursor,
    results,
    searchText: entry.text,
    quantity: entry.quantity,
    onKeyDown,
    pick: (product) => add(product, entry.quantity),
    add,
    scan,
    priceOf: (product) => listPrice(product, billType, priceList),
  };
}
