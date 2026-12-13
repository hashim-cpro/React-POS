import { createSelector, createSlice } from "@reduxjs/toolkit";
import { addDays } from "date-fns";
import { selectProducts, stockAdjusted } from "../inventory/inventorySlice";
import { priceLine, summarise, toCents } from "./lineMath";
import { storeDataLoaded } from "../../store/remoteActions";
import { partyBalanceChanged, recordedBill, restock, saleHeld, heldRemoved, selectParties } from "./salesSlice";

const EMPTY_BILL = { items: [], selectedId: null, customerId: null, billDiscount: null, credit: null, priceList: "wholesale", termsDays: 0 };

const emptied = (state) => ({ ...state, ...EMPTY_BILL, priceList: state.priceList });

const findItem = (state, id) => state.items.find((item) => item.id === id);

const cartSlice = createSlice({
  name: "cart",
  initialState: { ...EMPTY_BILL, billType: "retail", scannerSeen: false },
  reducers: {
    itemAdded: (state, { payload: { product, quantity } }) => {
      const item = findItem(state, product.id);
      if (item) {
        item.quantity += quantity;
        item.flash += 1;
      } else {
        state.items.push({ ...product, quantity, packSize: 1, discount: null, priceOverride: null, flash: 0 });
      }
      state.selectedId = product.id;
    },
    itemRestored: (state, { payload: item }) => {
      const existing = findItem(state, item.id);
      if (existing) existing.quantity += item.quantity;
      else state.items.push(item);
      state.selectedId = item.id;
    },
    lineChanged: (state, { payload: { id, ...changes } }) => {
      Object.assign(findItem(state, id), changes);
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
    customerChanged: (state, { payload: party }) => {
      state.customerId = party?.id ?? null;
      if (party?.priceList) state.priceList = party.priceList;
      state.termsDays = party?.termsDays ?? 0;
    },
    termsChanged: (state, { payload }) => {
      state.termsDays = payload;
    },
    priceListChanged: (state, { payload }) => {
      state.priceList = payload;
    },
    billDiscountChanged: (state, { payload }) => {
      state.billDiscount = payload;
    },
    creditApplied: (state, { payload }) => {
      state.credit = payload;
    },
    scannerSeen: (state) => {
      state.scannerSeen = true;
    },
    billLoaded: (state, { payload }) => ({ ...state, ...EMPTY_BILL, ...payload }),
    cleared: emptied,
  },
  extraReducers: (builder) => builder.addCase(storeDataLoaded, emptied),
});

const { itemAdded, itemRestored, itemRemoved, billLoaded, cleared } = cartSlice.actions;
export const {
  lineChanged,
  billTypeChanged,
  lineSelected,
  customerChanged,
  priceListChanged,
  termsChanged,
  billDiscountChanged,
  creditApplied,
  scannerSeen,
} = cartSlice.actions;

export const selectCart = (state) => state.cart;
export const selectBillType = (state) => state.cart.billType;
export const selectSelectedLineId = (state) => state.cart.selectedId;
export const selectScannerSeen = (state) => state.cart.scannerSeen;

export const selectCustomer = createSelector([selectCart, selectParties], (cart, parties) =>
  parties.find((party) => party.id === cart.customerId) ?? null
);

export const selectCartLines = createSelector([selectCart], ({ items, billType, priceList }) =>
  items.map((item) => priceLine(item, billType, priceList))
);

export const selectCartSummary = createSelector([selectCartLines, selectCart, selectCustomer], (lines, cart, customer) =>
  summarise(lines, {
    billDiscount: cart.billDiscount,
    partyPercent: cart.billType === "wholesale" ? (customer?.discount ?? 0) : 0,
    credit: cart.credit?.amount ?? 0,
  })
);

export const selectSelectedLine = createSelector([selectCartLines, selectSelectedLineId], (lines, id) =>
  lines.find((line) => line.id === id) ?? null
);

export const availableStock = (state, id) => selectProducts(state).find((product) => product.id === id)?.quantity ?? 0;

export const addToCart = (product, quantity = 1) => (dispatch, getState) => {
  const enough = quantity <= availableStock(getState(), product.id);
  dispatch(itemAdded({ product, quantity }));
  dispatch(stockAdjusted({ id: product.id, delta: -quantity }));
  return enough;
};

export const changeQuantity = ({ id }, quantity) => (dispatch, getState) => {
  const item = findItem(getState().cart, id);
  if (!item) return true;
  const enough = quantity - item.quantity <= availableStock(getState(), item.id);
  dispatch(lineChanged({ id: item.id, quantity }));
  dispatch(stockAdjusted({ id: item.id, delta: item.quantity - quantity }));
  return enough;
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
  restock(dispatch, items, 1);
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

const billSnapshot = ({ items, selectedId, customerId, billDiscount, credit, priceList, termsDays, billType }) => ({
  items,
  selectedId,
  customerId,
  billDiscount,
  credit,
  priceList,
  termsDays,
  billType,
});

export const holdCart = () => (dispatch, getState) => {
  const state = getState();
  if (!state.cart.items.length) return null;
  const { payload } = dispatch(
    saleHeld({ ...billSnapshot(state.cart), total: selectCartSummary(state).total, partyName: selectCustomer(state)?.name ?? null })
  );
  dispatch(cleared());
  return payload;
};

export const recallHeld = (entry) => (dispatch) => {
  dispatch(holdCart());
  dispatch(heldRemoved(entry.id));
  dispatch(billLoaded(billSnapshot(entry)));
};

export const checkout = ({ payments, paid }) => (dispatch, getState) => {
  const state = getState();
  const summary = selectCartSummary(state);
  const customer = selectCustomer(state);
  const { billType, credit, termsDays } = state.cart;
  const due = toCents(summary.total - paid);
  const balanceDelta = customer && due > 0 ? due : 0;
  const sale = recordedBill(dispatch, getState, {
    type: "sale",
    items: selectCartLines(state),
    subtotal: summary.subtotal,
    discount: toCents(summary.discount + summary.partyDiscount),
    credit: credit ?? null,
    total: summary.total,
    payments,
    due: Math.max(0, due),
    balanceDelta,
    dueDate: due > 0 ? addDays(new Date(), termsDays).toISOString() : null,
    partyId: customer?.id ?? null,
    partyName: customer?.name ?? null,
    previousBalance: customer?.balance ?? 0,
    billType,
  });
  if (balanceDelta) dispatch(partyBalanceChanged({ id: customer.id, delta: balanceDelta }));
  dispatch(cleared());
  return sale;
};

export default cartSlice.reducer;
