import { toRupees } from "../money";

const PAID_FROM_METHODS = { Drawer: "method-cash", Bank: "method-bank-transfer" };

export const methodIdForPaidFrom = (paidFrom) => PAID_FROM_METHODS[paidFrom] ?? PAID_FROM_METHODS.Drawer;

export const paidFromOf = (methodId) => (methodId === PAID_FROM_METHODS.Bank ? "Bank" : "Drawer");

export const repeatsValue = (repeats) => (repeats ? repeats.toLowerCase() : "none");

export const repeatsLabel = (value) => (value && value !== "none" ? value.charAt(0).toUpperCase() + value.slice(1) : null);

export const expenseToLegacy = (expense, categoryName) => ({
  id: expense.id,
  number: expense.number,
  amount: toRupees(expense.amount),
  date: expense.createdAt?.slice(0, 10) === expense.date ? expense.createdAt : `${expense.date}T12:00:00.000Z`,
  category: categoryName ?? "",
  description: expense.note ?? "",
  paidFrom: paidFromOf(expense.methodId),
  repeats: repeatsLabel(expense.repeats),
});
