import { createSelector } from "@reduxjs/toolkit";
import createRecordsSlice from "../../store/createRecordsSlice";
import { createRecord, recordActions, removeRecord, updateRecord } from "../../store/recordActions";
import { reservedByProduct, withReservations } from "../sales/stockReservations";

const NAME_KEPT_ON_MOVES = 120;
const CORRECTION_REASON = "Count correction";
const NONE = [];

const inventorySlice = createRecordsSlice({ name: "inventory" });

const products = recordActions("products");

export const productAdded = products.added;
export const productRemoved = products.removed;
export const productRestored = products.restored;

const selectStoredProducts = (state) => state.inventory.products;
const selectCartItems = (state) => state.cart.items;
const selectHeldSales = (state) => state.sales.held ?? NONE;

export const selectProducts = createSelector([selectStoredProducts, selectCartItems, selectHeldSales], (stored, items, held) =>
  withReservations(stored, reservedByProduct(items, held))
);

const findProduct = (state, id) => selectProducts(state).find((product) => product.id === id) ?? null;

export const stockMoved = ({ productId, name, delta, reason, before }) =>
  createRecord("stock_moves", { productId, name: String(name ?? "").slice(0, NAME_KEPT_ON_MOVES), delta, reason, before, date: new Date().toISOString() });

export const stockMoveUndone = (moveId) => removeRecord("stock_moves", moveId);

export const productUpdated = ({ id, quantity, ...changes }) => (dispatch, getState) => {
  const shown = findProduct(getState(), id);
  const product = dispatch(updateRecord("products", id, changes));
  const delta = quantity === undefined || !shown ? 0 : Number(quantity) - shown.quantity;
  if (product && Number.isFinite(delta) && delta) dispatch(stockMoved({ productId: id, name: shown.name, delta, reason: CORRECTION_REASON, before: shown.quantity }));
  return product;
};

export const selectStockMoves = createSelector([(state) => state.inventory.moves ?? NONE, selectStoredProducts], (moves, stored) => {
  const names = new Map(stored.map((product) => [product.id, product.name]));
  return moves.map((move) => (names.has(move.productId) && names.get(move.productId) !== move.name ? { ...move, name: names.get(move.productId) } : move));
});

export default inventorySlice.reducer;
