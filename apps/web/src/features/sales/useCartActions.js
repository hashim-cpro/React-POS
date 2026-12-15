import { useCallback, useMemo } from "react";
import { useDispatch, useStore } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import useToast from "../../hooks/useToast";
import { formatMoney } from "../../lib/format";
import {
  addToCart,
  availableStock,
  billDiscountChanged,
  changeQuantity,
  clearCart,
  holdCart,
  lineChanged,
  recallHeld,
  removeFromCart,
  restoreLine,
} from "./cartSlice";
import { maxLineDiscount } from "./lineMath";
import { heldRestored } from "../../data/drafts/held";

const undoAction = (onClick) => [{ label: "Undo", shortcut: shortcuts.undo, onClick }];

const stockMessage = (name, left) => (left > 0 ? `Only ${left} ${name} left in stock.` : `${name} is out of stock.`);

export default function useCartActions() {
  const dispatch = useDispatch();
  const store = useStore();
  const showToast = useToast();

  const guarded = useCallback(
    (name, id, action) => {
      const left = availableStock(store.getState(), id);
      if (!dispatch(action)) showToast({ tone: "error", message: stockMessage(name, left) });
    },
    [dispatch, store, showToast]
  );

  const addProduct = useCallback((product, quantity = 1) => guarded(product.name, product.id, addToCart(product, quantity)), [guarded]);

  const removeLine = useCallback(
    (id) => {
      const item = dispatch(removeFromCart(id));
      if (item) showToast({ message: `Removed ${item.name}`, actions: undoAction(() => dispatch(restoreLine(item))) });
    },
    [dispatch, showToast]
  );

  const setQuantity = useCallback(
    (line, quantity) => {
      if (quantity <= 0) removeLine(line.id);
      else guarded(line.name, line.id, changeQuantity(line, quantity));
    },
    [guarded, removeLine]
  );

  const setPackSize = useCallback(
    (line, packSize) => {
      dispatch(lineChanged({ id: line.id, packSize }));
      setQuantity(line, Math.ceil(line.quantity / packSize) * packSize);
    },
    [dispatch, setQuantity]
  );

  const discountLine = useCallback(
    (line, adjustment) => {
      const max = maxLineDiscount(line);
      const wanted = adjustment.kind === "percent" ? (line.gross * adjustment.value) / 100 : adjustment.value;
      const allowed = wanted <= max + 0.001;
      dispatch(lineChanged({ id: line.id, discount: allowed ? adjustment : { kind: "amount", value: max } }));
      if (!allowed) showToast({ tone: "error", message: `${line.name} can take at most ${formatMoney(max)} off to keep its margin.` });
    },
    [dispatch, showToast]
  );

  const discountBill = useCallback((adjustment) => dispatch(billDiscountChanged(adjustment)), [dispatch]);

  const setPrice = useCallback((line, price) => dispatch(lineChanged({ id: line.id, priceOverride: price })), [dispatch]);

  const clear = useCallback(() => {
    const items = dispatch(clearCart());
    if (items.length) showToast({ message: "Cleared the sale", actions: undoAction(() => items.forEach((item) => dispatch(restoreLine(item)))) });
  }, [dispatch, showToast]);

  const hold = useCallback(() => {
    const entry = dispatch(holdCart());
    if (entry) showToast({ message: `Held the sale · ${formatMoney(entry.total)}`, actions: undoAction(() => dispatch(recallHeld(entry))) });
    return entry;
  }, [dispatch, showToast]);

  const recall = useCallback((entry) => dispatch(recallHeld(entry)), [dispatch]);

  const restoreHeld = useCallback((entry) => dispatch(heldRestored(entry)), [dispatch]);

  return useMemo(
    () => ({ addProduct, removeLine, setQuantity, setPackSize, discountLine, discountBill, setPrice, clear, hold, recall, restoreHeld }),
    [addProduct, removeLine, setQuantity, setPackSize, discountLine, discountBill, setPrice, clear, hold, recall, restoreHeld]
  );
}
