import createRecordsSlice from "../../store/createRecordsSlice";
import { stockAdjusted } from "../inventory/inventorySlice";

const purchasesSlice = createRecordsSlice({ name: "purchases", field: "purchases", idPrefix: "purch" });

const { added: purchaseRecorded } = purchasesSlice.actions;

export const recordPurchase = (product, details) => (dispatch) => {
  dispatch(
    purchaseRecorded({
      ...details,
      productId: product.id,
      productName: product.name,
      totalCost: details.quantity * details.costPerUnit,
    })
  );
  dispatch(stockAdjusted({ id: product.id, delta: details.quantity }));
};

export const selectPurchases = (state) => state.purchases.purchases;

export default purchasesSlice.reducer;
