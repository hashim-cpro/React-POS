import createId from "../../lib/id";
import createRecordsSlice from "../../store/createRecordsSlice";

const MOVES_KEPT = 2000;

const inventorySlice = createRecordsSlice({
  name: "inventory",
  field: "products",
  idPrefix: "prod",
  initialState: { moves: [] },
  reducers: {
    stockAdjusted: (state, { payload: { id, delta } }) => {
      const product = state.products.find((entry) => entry.id === id);
      if (product) product.quantity += delta;
    },
    stockMoved: {
      reducer: (state, { payload: move }) => {
        const product = state.products.find((entry) => entry.id === move.productId);
        if (!product) return;
        product.quantity += move.delta;
        state.moves = [move, ...(state.moves ?? [])].slice(0, MOVES_KEPT);
      },
      prepare: (move) => ({ payload: { ...move, id: createId("move"), date: new Date().toISOString() } }),
    },
    stockMoveUndone: (state, { payload: moveId }) => {
      const move = (state.moves ?? []).find((entry) => entry.id === moveId);
      const product = move && state.products.find((entry) => entry.id === move.productId);
      if (!product) return;
      product.quantity -= move.delta;
      state.moves = state.moves.filter((entry) => entry.id !== moveId);
    },
  },
});

export const {
  added: productAdded,
  updated: productUpdated,
  removed: productRemoved,
  restored: productRestored,
  stockAdjusted,
  stockMoved,
  stockMoveUndone,
} = inventorySlice.actions;

export const selectProducts = (state) => state.inventory.products;

export const selectStockMoves = (state) => state.inventory.moves ?? [];

export default inventorySlice.reducer;
