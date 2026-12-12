import { createSelector } from "@reduxjs/toolkit";
import createRecordsSlice from "../../store/createRecordsSlice";
import { unique } from "../../lib/math";
import { productUpdated, stockAdjusted } from "../inventory/inventorySlice";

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

export const saveBill = ({ supplier, date, notes, lines }) => (dispatch) => {
  const billId = `bill_${Date.now().toString(36)}`;
  lines.forEach(({ product, quantity, costPerUnit }) => {
    dispatch(recordPurchase(product, { billId, supplier, date, notes, quantity, costPerUnit }));
    if (costPerUnit !== product.purchaseRate) dispatch(productUpdated({ id: product.id, purchaseRate: costPerUnit }));
  });
};

export const selectPurchases = (state) => state.purchases.purchases;

export const selectSuppliers = createSelector([selectPurchases], (purchases) => unique(purchases.map((purchase) => purchase.supplier)));

export default purchasesSlice.reducer;
