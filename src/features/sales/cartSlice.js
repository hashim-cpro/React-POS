import { createSelector, createSlice } from "@reduxjs/toolkit";
import { applyDiscount, unitPrice } from "../../lib/pricing";
import { sumBy } from "../../lib/math";
import { selectProducts, stockAdjusted } from "../inventory/inventorySlice";
import { saleRecorded } from "./salesSlice";

const findItem = (state, id) => state.items.find((item) => item.id === id);

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [], billType: "retail", selectedId: null },
  reducers: {
    itemAdded: (state, { payload: { product, quantity } }) => {
      const item = findItem(state, product.id);
      if (item) item.quantity += quantity;
      else state.items.push({ ...product, quantity, discount: 0 });
      state.selectedId = product.id;
    },
    itemRestored: (state, { payload: item }) => {
      const existing = findItem(state, item.id);
      if (existing) existing.quantity += item.quantity;
      else state.items.push(item);
      state.selectedId = item.id;
    },
    quantityChanged: (state, { payload: { id, quantity } }) => {
      findItem(state, id).quantity = quantity;
    },
    discountChanged: (state, { payload: { id, discount } }) => {
      findItem(state, id).discount = discount;
    },
    itemRemoved: (state, { payload: id }) => {
      state.items = state.items.filter((item) => item.id !== id);
      if (state.selectedId === id) state.selectedId = state.items.at(-1)?.id ?? null;
    },
    lineSelected: (state, { payload: id }) => {
      state.selectedId = id;
    },
    billTypeChanged: (state, { payload }) => {
      state.billType = payload;
    },
    cleared: (state) => {
      state.items = [];
      state.selectedId = null;
    },
  },
});

const { itemAdded, itemRestored, quantityChanged, itemRemoved, cleared } = cartSlice.actions;
export const { discountChanged, billTypeChanged, lineSelected } = cartSlice.actions;

export const selectBillType = (state) => state.cart.billType;
export const selectSelectedLineId = (state) => state.cart.selectedId;

export const selectCartLines = createSelector([(state) => state.cart], ({ items, billType }) =>
  items.map((item) => {
    const price = unitPrice(item, billType);
    const finalPrice = applyDiscount(price, item.discount);
    return { ...item, unitPrice: price, finalPrice, lineTotal: finalPrice * item.quantity };
  })
);

export const selectCartSummary = createSelector([selectCartLines], (lines) => {
  const subtotal = sumBy(lines, (line) => line.unitPrice * line.quantity);
  const total = sumBy(lines, (line) => line.lineTotal);
  return { subtotal, discount: subtotal - total, total, count: sumBy(lines, (line) => line.quantity) };
});

export const selectCartTotal = (state) => selectCartSummary(state).total;

export const availableStock = (state, id) => selectProducts(state).find((product) => product.id === id)?.quantity ?? 0;

export const addToCart = (product, quantity = 1) => (dispatch, getState) => {
  if (quantity > availableStock(getState(), product.id)) return false;
  dispatch(itemAdded({ product, quantity }));
  dispatch(stockAdjusted({ id: product.id, delta: -quantity }));
  return true;
};

export const changeQuantity = (item, quantity) => (dispatch, getState) => {
  if (quantity - item.quantity > availableStock(getState(), item.id)) return false;
  dispatch(quantityChanged({ id: item.id, quantity }));
  dispatch(stockAdjusted({ id: item.id, delta: item.quantity - quantity }));
  return true;
};

export const removeFromCart = (id) => (dispatch, getState) => {
  const item = findItem(getState().cart, id);
  if (!item) return null;
  dispatch(itemRemoved(id));
  dispatch(stockAdjusted({ id, delta: item.quantity }));
  return item;
};

export const restoreLine = (item) => (dispatch) => {
  dispatch(itemRestored(item));
  dispatch(stockAdjusted({ id: item.id, delta: -item.quantity }));
};

export const clearCart = () => (dispatch, getState) => {
  const { items } = getState().cart;
  items.forEach((item) => dispatch(stockAdjusted({ id: item.id, delta: item.quantity })));
  dispatch(cleared());
  return items;
};

export const moveSelection = (step) => (dispatch, getState) => {
  const { items, selectedId } = getState().cart;
  if (!items.length) return;
  const index = items.findIndex((item) => item.id === selectedId);
  const next = Math.min(items.length - 1, Math.max(0, (index === -1 ? items.length : index) + step));
  dispatch(lineSelected(items[next].id));
};

export const checkout = (payments) => (dispatch, getState) => {
  const state = getState();
  const { payload: sale } = dispatch(
    saleRecorded({
      items: selectCartLines(state),
      total: selectCartTotal(state),
      payments,
      billType: selectBillType(state),
      date: new Date().toISOString(),
    })
  );
  dispatch(cleared());
  return sale;
};

export default cartSlice.reducer;
