import { createSelector } from "@reduxjs/toolkit";
import { isToday } from "date-fns";
import createRecordsSlice from "../../store/createRecordsSlice";
import createId from "../../lib/id";
import { sumBy } from "../../lib/math";
import sortRecords from "../../lib/sort";
import { stockAdjusted } from "../inventory/inventorySlice";

const FIRST_NUMBER = 1001;
const NONE = [];
const now = () => new Date().toISOString();
const withId = (prefix) => (record) => ({ payload: { ...record, id: createId(prefix), createdAt: now() } });

const salesSlice = createRecordsSlice({
  name: "sales",
  field: "sales",
  idPrefix: "sale",
  initialState: { held: [], parties: [], nextNumber: FIRST_NUMBER },
  reducers: {
    billRecorded: {
      reducer: (state, { payload }) => {
        state.nextNumber = state.nextNumber ?? FIRST_NUMBER;
        state.sales.unshift({ ...payload, number: state.nextNumber });
        state.nextNumber += 1;
      },
      prepare: withId("sale"),
    },
    billPaid: (state, { payload: { id, amount } }) => {
      const sale = state.sales.find((record) => record.id === id);
      sale.due = Math.max(0, (sale.due ?? 0) - amount);
      sale.payments.push({ method: "cash", amount, date: now() });
    },
    paymentReversed: (state, { payload: id }) => {
      const sale = state.sales.find((record) => record.id === id);
      const payment = sale.payments.pop();
      sale.due = (sale.due ?? 0) + payment.amount;
    },
    saleHeld: {
      reducer: (state, { payload }) => {
        (state.held ??= []).unshift(payload);
      },
      prepare: withId("held"),
    },
    heldRestored: (state, { payload }) => {
      (state.held ??= []).unshift(payload);
    },
    heldRemoved: (state, { payload: id }) => {
      state.held = (state.held ?? []).filter((entry) => entry.id !== id);
    },
    partyAdded: {
      reducer: (state, { payload }) => {
        (state.parties ??= []).push(payload);
      },
      prepare: withId("party"),
    },
    partyBalanceChanged: (state, { payload: { id, delta } }) => {
      const party = (state.parties ?? []).find((record) => record.id === id);
      if (party) party.balance = Math.round(((party.balance ?? 0) + delta) * 100) / 100;
    },
  },
});

export const {
  removed: saleRemoved,
  billRecorded,
  billPaid,
  paymentReversed,
  saleHeld,
  heldRestored,
  heldRemoved,
  partyAdded,
  partyBalanceChanged,
} = salesSlice.actions;

export const selectSales = (state) => state.sales.sales;
export const selectHeld = (state) => state.sales.held ?? NONE;
export const selectParties = (state) => state.sales.parties ?? NONE;
export const selectNextNumber = (state) => state.sales.nextNumber ?? FIRST_NUMBER;
export const selectParty = (state, id) => selectParties(state).find((party) => party.id === id) ?? null;

export const selectTodaySales = createSelector([selectSales], (sales) => sales.filter((sale) => isToday(new Date(sale.date))));

export const selectTodayTotal = createSelector([selectTodaySales], (sales) => sumBy(sales, (sale) => sale.total));

export const selectRecentSales = createSelector([selectSales], (sales) =>
  sortRecords(sales, { key: "date", direction: "desc" }).slice(0, 6)
);

export const billNumber = (sale) => (sale.number ? `#${sale.number}` : `#${sale.id.slice(-6).toUpperCase()}`);

export const findBill = (sales, query) => {
  const wanted = query.trim().replace(/^#/, "").toLowerCase();
  if (!wanted) return null;
  return sales.find((sale) => String(sale.number ?? "") === wanted || sale.id.toLowerCase() === wanted) ?? null;
};

export const returnedQuantities = (sales, saleId) =>
  sales
    .filter((sale) => sale.returnOf === saleId)
    .flatMap((sale) => sale.items)
    .reduce((totals, item) => ({ ...totals, [item.id]: (totals[item.id] ?? 0) - item.quantity }), {});

export const restock = (dispatch, items, sign) =>
  items.forEach((item) => dispatch(stockAdjusted({ id: item.id, delta: sign * item.quantity })));

export const recordedBill = (dispatch, getState, bill) => {
  const { payload } = dispatch(billRecorded({ date: now(), ...bill }));
  return selectSales(getState()).find((sale) => sale.id === payload.id);
};

export const voidSale = (sale) => (dispatch) => {
  dispatch(saleRemoved(sale.id));
  restock(dispatch, sale.items, 1);
  if (sale.partyId && sale.balanceDelta) dispatch(partyBalanceChanged({ id: sale.partyId, delta: -sale.balanceDelta }));
};

export const recordReturn = ({ sale, lines, method }) => (dispatch, getState) => {
  const total = -Math.round(sumBy(lines, (line) => line.lineTotal) * 100) / 100;
  const onAccount = method === "credit" && sale?.partyId;
  const bill = recordedBill(dispatch, getState, {
    type: "return",
    returnOf: sale?.id ?? null,
    returnOfNumber: sale?.number ?? null,
    partyId: sale?.partyId ?? null,
    billType: sale?.billType ?? "retail",
    items: lines.map((line) => ({ ...line, quantity: -line.quantity, lineTotal: -line.lineTotal })),
    total,
    due: 0,
    balanceDelta: onAccount ? total : 0,
    payments: [{ method, amount: total }],
  });
  restock(dispatch, lines, 1);
  if (onAccount) dispatch(partyBalanceChanged({ id: sale.partyId, delta: total }));
  return bill;
};

export const paymentUndone = (sale) => (dispatch) => {
  dispatch(paymentReversed(sale.id));
  if (sale.partyId) dispatch(partyBalanceChanged({ id: sale.partyId, delta: sale.due }));
};

export const recordPayment = (sale, amount) => (dispatch) => {
  dispatch(billPaid({ id: sale.id, amount }));
  if (sale.partyId) dispatch(partyBalanceChanged({ id: sale.partyId, delta: -amount }));
};

export default salesSlice.reducer;
