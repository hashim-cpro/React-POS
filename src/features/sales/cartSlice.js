import { createSelector, createSlice } from "@reduxjs/toolkit";
import { applyDiscount, unitPrice } from "../../lib/pricing";
import { sumBy } from "../../lib/math";
import { selectProducts, stockAdjusted } from "../inventory/inventorySlice";
import { saleRecorded } from "./salesSlice";

const findItem = (state, id) => state.items.find((item) => item.id === id);

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [], billType: "retail" },
  reducers: {
    itemAdded: (state, { payload: product }) => {
      const item = findItem(state, product.id);
      if (item) item.quantity += 1;
      else state.items.push({ ...product, quantity: 1, discount: 0 });
    },
    quantityChanged: (state, { payload: { id, quantity } }) => {
      findItem(state, id).quantity = quantity;
    },
    discountChanged: (state, { payload: { id, discount } }) => {
      findItem(state, id).discount = discount;
    },
    itemRemoved: (state, { payload: id }) => {
      state.items = state.items.filter((item) => item.id !== id);
    },
    billTypeChanged: (state, { payload }) => {
      state.billType = payload;
    },
    cleared: (state) => {
      state.items = [];
    },
  },
});

const { itemAdded, quantityChanged, itemRemoved, cleared } = cartSlice.actions;
export const { discountChanged, billTypeChanged } = cartSlice.actions;

export const selectBillType = (state) => state.cart.billType;

export const selectCartLines = createSelector([(state) => state.cart], ({ items, billType }) =>
  items.map((item) => {
    const price = unitPrice(item, billType);
    const finalPrice = applyDiscount(price, item.discount);
    return { ...item, unitPrice: price, finalPrice, lineTotal: finalPrice * item.quantity };
  })
);

export const selectCartTotal = createSelector([selectCartLines], (lines) =>
  sumBy(lines, (line) => line.lineTotal)
);

const availableStock = (state, id) => selectProducts(state).find((product) => product.id === id)?.quantity ?? 0;

export const addToCart = (product) => (dispatch) => {
  if (product.quantity <= 0) return;
  dispatch(itemAdded(product));
  dispatch(stockAdjusted({ id: product.id, delta: -1 }));
};

export const changeQuantity = (item, quantity) => (dispatch, getState) => {
  if (Number.isNaN(quantity) || quantity < 0) return true;
  if (quantity - item.quantity > availableStock(getState(), item.id)) return false;
  dispatch(quantityChanged({ id: item.id, quantity }));
  dispatch(stockAdjusted({ id: item.id, delta: item.quantity - quantity }));
  return true;
};

export const removeFromCart = (item) => (dispatch) => {
  dispatch(itemRemoved(item.id));
  dispatch(stockAdjusted({ id: item.id, delta: item.quantity }));
};

export const clearCart = () => (dispatch, getState) => {
  getState().cart.items.forEach((item) => dispatch(stockAdjusted({ id: item.id, delta: item.quantity })));
  dispatch(cleared());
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
