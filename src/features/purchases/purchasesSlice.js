import { createSelector } from "@reduxjs/toolkit";
import createRecordsSlice from "../../store/createRecordsSlice";
import { sumBy, unique } from "../../lib/math";
import sortRecords from "../../lib/sort";
import { productAdded, productUpdated, selectProducts, stockAdjusted } from "../inventory/inventorySlice";
import generateSku from "../inventory/sku";
import { billBalance, billTotal, emptyDraft, linesTotal, normalizeLines } from "./purchaseBill";

const purchasesSlice = createRecordsSlice({
  name: "purchases",
  field: "bills",
  idPrefix: "bill",
  initialState: { purchases: [], draft: null },
  reducers: {
    draftChanged: (state, { payload }) => {
      state.draft = { ...(state.draft ?? emptyDraft()), ...payload, updatedAt: new Date().toISOString() };
    },
    draftReplaced: (state, { payload }) => {
      state.draft = payload;
    },
  },
});

const { added: billAdded, removed: billRemoved } = purchasesSlice.actions;
export const { draftChanged, draftReplaced } = purchasesSlice.actions;

const createProduct = (line, products) => (dispatch) =>
  dispatch(
    productAdded({
      name: line.name,
      purchaseRate: line.cost,
      retailPrice: line.sellPrice,
      wholesalePrice: line.sellPrice,
      minWholesaleQty: 10,
      quantity: 0,
      minStockLevel: 5,
      category: "",
      location: "",
      description: "",
      image: "",
      sku: generateSku("", products),
    })
  ).payload;

const receiveLine = (line) => (dispatch, getState) => {
  const products = selectProducts(getState());
  const product = products.find((entry) => entry.id === line.productId) ?? dispatch(createProduct(line, products));
  dispatch(stockAdjusted({ id: product.id, delta: line.quantity }));
  if (product.purchaseRate !== line.cost || product.retailPrice !== line.sellPrice) {
    dispatch(productUpdated({ id: product.id, purchaseRate: line.cost, retailPrice: line.sellPrice }));
  }
  return { ...line, productId: product.id, previousCost: product.purchaseRate, previousSellPrice: product.retailPrice };
};

export const saveBill = ({ updatedAt, ...draft }) => (dispatch) => {
  const lines = normalizeLines(draft.lines).map((line) => dispatch(receiveLine(line)));
  const bill = {
    ...draft,
    lines,
    date: draft.date || new Date().toISOString(),
    freight: Number(draft.freight) || 0,
    paid: Number(draft.paid) || 0,
    draftedAt: updatedAt,
  };
  return dispatch(billAdded({ ...bill, total: billTotal(bill) })).payload;
};

export const undoBill = (bill) => (dispatch) => {
  dispatch(billRemoved(bill.id));
  bill.lines.forEach((line) => {
    dispatch(stockAdjusted({ id: line.productId, delta: -line.quantity }));
    dispatch(productUpdated({ id: line.productId, purchaseRate: line.previousCost, retailPrice: line.previousSellPrice }));
  });
};

const legacyBills = (records) =>
  Object.values(
    records.reduce((bills, record) => {
      const id = record.billId ?? record.id;
      const bill = bills[id] ?? { id, supplier: record.supplier ?? "", invoiceNo: record.notes ?? "", date: record.date, payment: "paid", freight: 0, lines: [] };
      bill.lines.push({ id: record.id, productId: record.productId, name: record.productName, quantity: record.quantity, cost: record.costPerUnit });
      bills[id] = bill;
      return bills;
    }, {})
  ).map((bill) => ({ ...bill, total: linesTotal(bill.lines) }));

export const selectDraft = (state) => state.purchases.draft;

export const selectBills = createSelector([(state) => state.purchases.bills, (state) => state.purchases.purchases], (bills, legacy) =>
  sortRecords([...(bills ?? []), ...legacyBills(legacy ?? [])], { key: "date", direction: "desc" })
);

export const selectSuppliers = createSelector([selectBills], (bills) => unique(bills.map((bill) => bill.supplier)));

export const selectUnpaidBills = createSelector([selectBills], (bills) =>
  bills.filter((bill) => billBalance(bill) > 0).map((bill) => ({ ...bill, balance: billBalance(bill) }))
);

export const selectSupplierBalance = createSelector([selectUnpaidBills, (_, supplier) => supplier], (bills, supplier) =>
  sumBy(
    bills.filter((bill) => bill.supplier === supplier),
    (bill) => bill.balance
  )
);

export default purchasesSlice.reducer;
