import { useCallback, useMemo } from "react";
import { useDispatch, useStore } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import useToast from "../../hooks/useToast";
import { formatPercent } from "../../lib/format";
import { maxDiscountPercent } from "../../lib/pricing";
import { addToCart, availableStock, changeQuantity, clearCart, discountChanged, removeFromCart, restoreLine } from "./cartSlice";

const undoAction = (onClick) => [{ label: "Undo", shortcut: shortcuts.undo, onClick }];

export default function useCartActions() {
  const dispatch = useDispatch();
  const store = useStore();
  const showToast = useToast();

  const stockError = useCallback(
    (name, id) => {
      const left = availableStock(store.getState(), id);
      showToast({ tone: "error", message: left > 0 ? `Only ${left} more ${name} in stock.` : `${name} is out of stock.` });
    },
    [store, showToast]
  );

  const removeLine = useCallback(
    (id) => {
      const item = dispatch(removeFromCart(id));
      if (item) showToast({ message: `Removed ${item.name}`, actions: undoAction(() => dispatch(restoreLine(item))) });
    },
    [dispatch, showToast]
  );

  const addProduct = useCallback(
    (product, quantity = 1) => {
      const added = dispatch(addToCart(product, quantity));
      if (!added) stockError(product.name, product.id);
      return added;
    },
    [dispatch, stockError]
  );

  const setQuantity = useCallback(
    (line, quantity) => {
      if (quantity <= 0) removeLine(line.id);
      else if (!dispatch(changeQuantity(line, quantity))) stockError(line.name, line.id);
    },
    [dispatch, removeLine, stockError]
  );

  const setDiscount = useCallback(
    (line, percent) => {
      const max = Math.floor(maxDiscountPercent(line.unitPrice, line.purchaseRate));
      const discount = Math.min(Math.max(0, percent || 0), max);
      dispatch(discountChanged({ id: line.id, discount }));
      if (percent > max) showToast({ tone: "error", message: `${line.name} can take at most ${formatPercent(max)} off to keep its margin.` });
    },
    [dispatch, showToast]
  );

  const clear = useCallback(() => {
    const items = dispatch(clearCart());
    if (items.length) showToast({ message: "Cleared the sale", actions: undoAction(() => items.forEach((item) => dispatch(restoreLine(item)))) });
  }, [dispatch, showToast]);

  return useMemo(
    () => ({ addProduct, removeLine, setQuantity, setDiscount, clear }),
    [addProduct, removeLine, setQuantity, setDiscount, clear]
  );
}
