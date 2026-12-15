import { addMonths, differenceInCalendarDays, endOfMonth, format, getDaysInMonth, isSameMonth, min, parseISO, setDate, startOfMonth, subDays, subMonths } from "date-fns";
import { sumBy, totalsBy } from "../../../lib/math";
import { saleProfit } from "../dashboard/dashboardStats";

const DUE_WINDOW_DAYS = 7;
const BACKDATE = /\bT-(\d+)\b/i;

const inRange = (records, start, end) => records.filter((record) => {
  const date = new Date(record.date);
  return date >= start && date <= end;
});

export const monthBounds = (month, now = new Date()) => {
  const start = startOfMonth(parseISO(`${month}-01`));
  const end = endOfMonth(start);
  return { start, end, upto: isSameMonth(start, now) ? now : end };
};

export const monthExpenses = (expenses, month) => {
  const { start, end } = monthBounds(month);
  return inRange(expenses, start, end);
};

export const shiftMonth = (month, step) => format(addMonths(parseISO(`${month}-01`), step), "yyyy-MM");

export const parseBackdate = (note, now = new Date()) => {
  const match = note.match(BACKDATE);
  if (!match) return { note: note.trim(), date: now };
  return { note: note.replace(BACKDATE, "").replace(/\s{2,}/g, " ").trim(), date: subDays(now, Number(match[1])) };
};

const isRecurring = (expense) => Boolean(expense.repeats);

const recurringKey = (expense) => `${expense.category}|${(expense.description ?? "").toLowerCase()}`;

export const expenseFigures = (expenses, sales, month, now = new Date()) => {
  const { start, end, upto } = monthBounds(month, now);
  const current = inRange(expenses, start, end);
  const previousStart = subMonths(start, 1);
  const previousSameDate = min([endOfMonth(previousStart), subMonths(upto, 1)]);
  const spent = sumBy(current, (expense) => expense.amount);
  const previousSpent = sumBy(inRange(expenses, previousStart, previousSameDate), (expense) => expense.amount);
  const days = differenceInCalendarDays(upto, start) + 1;
  const due = inRange(expenses, previousStart, endOfMonth(previousStart)).filter(isRecurring);
  const paidKeys = new Set(current.filter(isRecurring).map(recurringKey));
  const drawer = current.filter((expense) => (expense.paidFrom ?? "Drawer") === "Drawer");
  return {
    spent,
    change: previousSpent ? (spent - previousSpent) / previousSpent : null,
    previousLabel: format(previousStart, "MMM"),
    netProfit: sumBy(inRange(sales, start, end), saleProfit) - spent,
    perDay: days > 0 ? spent / days : 0,
    days,
    recurring: sumBy(current.filter(isRecurring), (expense) => expense.amount),
    recurringPaid: due.filter((expense) => paidKeys.has(recurringKey(expense))).length,
    recurringDue: Math.max(due.length, paidKeys.size),
    drawer: sumBy(drawer, (expense) => expense.amount),
    drawerCount: drawer.length,
  };
};

export const categoryBreakdown = (expenses, month) => {
  const { start } = monthBounds(month);
  const current = totalsBy(monthExpenses(expenses, month), (expense) => expense.category, (expense) => expense.amount);
  const previous = new Map(totalsBy(monthExpenses(expenses, format(subMonths(start, 1), "yyyy-MM")), (expense) => expense.category, (expense) => expense.amount).map((entry) => [entry.name, entry.value]));
  const total = sumBy(current, (entry) => entry.value);
  return [...current]
    .sort((a, b) => b.value - a.value)
    .map((entry) => ({ ...entry, share: total ? entry.value / total : 0, change: previous.has(entry.name) ? (entry.value - previous.get(entry.name)) / previous.get(entry.name) : null, isNew: !previous.has(entry.name) }));
};

export const dailySpend = (expenses, month, now = new Date()) => {
  const { start, upto } = monthBounds(month, now);
  const days = Math.min(getDaysInMonth(start), differenceInCalendarDays(upto, start) + 1);
  const totals = Array.from({ length: days }, () => 0);
  monthExpenses(expenses, month).forEach((expense) => {
    const index = new Date(expense.date).getDate() - 1;
    if (index < days) totals[index] += expense.amount;
  });
  return totals.map((value, index) => ({ day: index + 1, value, date: setDate(start, index + 1) }));
};

export const dueSoon = (expenses, now = new Date()) => {
  const latest = new Map();
  expenses.filter((expense) => expense.repeats === "Monthly").forEach((expense) => {
    const key = recurringKey(expense);
    if (!latest.has(key) || new Date(latest.get(key).date) < new Date(expense.date)) latest.set(key, expense);
  });
  return [...latest.values()]
    .map((expense) => ({ expense, due: addMonths(new Date(expense.date), 1) }))
    .map((entry) => ({ ...entry, inDays: differenceInCalendarDays(entry.due, now) }))
    .filter(({ inDays }) => inDays >= 0 && inDays <= DUE_WINDOW_DAYS)
    .sort((a, b) => a.due - b.due);
};
