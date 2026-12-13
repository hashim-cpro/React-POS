import { createSelector } from "@reduxjs/toolkit";
import { isToday } from "date-fns";
import createRecordsSlice from "../../store/createRecordsSlice";
import { createRecord, removeRecord, runAction } from "../../store/recordActions";
import { sumBy } from "../../lib/math";
import sortRecords from "../../lib/sort";
import { selectCurrentStore } from "../stores/storesSlice";

const FIRST_NUMBER = 1001;
const NONE = [];
const now = () => new Date().toISOString();
const roundMoney = (value) => Math.round(value * 100) / 100;

const salesSlice = createRecordsSlice({ name: "sales" });

export const saleRemoved = (id) => removeRecord("sales", id);
export const billRecorded = (bill) => createRecord("sales", bill);
export const saleHeld = (entry) => createRecord("drafts", entry);
export const heldRestored = (entry) => createRecord("drafts", entry);
export const heldRemoved = (id) => removeRecord("drafts", id);
export const partyAdded = (party) => createRecord("parties", party);

export const selectSales = (state) => state.sales.sales;
export const selectHeld = (state) => state.sales.held ?? NONE;
export const selectParties = (state) => state.sales.parties ?? NONE;
export const selectNextNumber = (state) => selectCurrentStore(state)?.nextSaleNumber ?? FIRST_NUMBER;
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

export const recordedBill = (dispatch, bill) => dispatch(billRecorded({ date: now(), ...bill }));

export const voidSale = (sale) => saleRemoved(sale.id);

export const recordReturn = ({ sale, lines, method }) => (dispatch) => {
  const total = -roundMoney(sumBy(lines, (line) => line.lineTotal));
  const onAccount = method === "credit" && sale?.partyId;
  return recordedBill(dispatch, {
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
};

const partyDelta = (sale, delta) => (sale.partyId && delta ? [{ table: "parties", rowId: sale.partyId, column: "balance", delta }] : []);

const salePatch = (sale, changes) => [{ table: "sales", rowId: sale.id, changes }];

const currentSale = (getState, sale) => selectSales(getState()).find((entry) => entry.id === sale.id) ?? null;

export const recordPayment = (sale, amount) => (dispatch, getState) => {
  const current = currentSale(getState, sale);
  const value = roundMoney(amount);
  if (!current || !(value > 0)) return null;
  const payments = [...(current.payments ?? []), { method: "cash", amount: value, date: now() }];
  const due = roundMoney(Math.max(0, (current.due ?? 0) - value));
  return dispatch(
    runAction("recordPayment", { saleId: current.id, amount: value, method: "cash" }, { label: `payment on bill ${billNumber(current)}`, effects: { patches: salePatch(current, { payments, due }), deltas: partyDelta(current, -value) } })
  );
};

export const paymentUndone = (sale) => (dispatch, getState) => {
  const current = currentSale(getState, sale);
  const last = current?.payments?.at(-1);
  if (!last) return null;
  const due = roundMoney((current.due ?? 0) + last.amount);
  return dispatch(
    runAction("reversePayment", { saleId: current.id, expectedPayments: current.payments.length }, { label: `payment on bill ${billNumber(current)}`, effects: { patches: salePatch(current, { payments: current.payments.slice(0, -1), due }), deltas: partyDelta(current, last.amount) } })
  );
};

export default salesSlice.reducer;
