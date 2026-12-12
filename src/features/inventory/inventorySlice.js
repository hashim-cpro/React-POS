import createRecordsSlice from "../../store/createRecordsSlice";

const inventorySlice = createRecordsSlice({
  name: "inventory",
  field: "products",
  idPrefix: "prod",
  reducers: {
    stockAdjusted: (state, { payload: { id, delta } }) => {
      const product = state.products.find((entry) => entry.id === id);
      if (product) product.quantity += delta;
    },
  },
});

export const { added: productAdded, updated: productUpdated, stockAdjusted } = inventorySlice.actions;

export const selectProducts = (state) => state.inventory.products;

export default inventorySlice.reducer;
