import { createSelector, createSlice } from "@reduxjs/toolkit";
import { inventoryLoaded } from "../../../engine";

const inventorySlice = createSlice({
  name: "inventory",
  initialState: { products: [], moves: [] },
  reducers: {},
  extraReducers: (builder) => builder.addCase(inventoryLoaded, (_, { payload }) => payload),
});

const selectReservedItems = createSelector([(state) => state.cart.items, (state) => state.sales.held], (items, held) => [...items, ...held.flatMap((entry) => entry.items)]);

export const selectStockedProducts = (state) => state.inventory.products;

export const selectProducts = createSelector([selectStockedProducts, selectReservedItems], (products, items) => {
  if (!items.length) return products;
  const inCart = items.reduce((totals, item) => totals.set(item.id, (totals.get(item.id) ?? 0) + item.quantity), new Map());
  return products.map((product) => (inCart.has(product.id) ? { ...product, quantity: product.quantity - inCart.get(product.id) } : product));
});

export const selectStockMoves = (state) => state.inventory.moves;

export default inventorySlice.reducer;
