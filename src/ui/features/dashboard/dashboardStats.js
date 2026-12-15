import { differenceInCalendarDays, format, isToday } from "date-fns";
import { sumBy } from "../../../lib/math";
import sortRecords from "../../../lib/sort";
import { billNumber } from "../sales/salesSlice";
import { bucketIndex, isWithin } from "./dashboardPeriod";

const OVERDUE_DAYS = 30;
const TOP_LIMIT = 5;

export const saleProfit = (sale) =>
  sumBy(sale.items ?? [], (item) => ((item.finalPrice ?? item.unitPrice) - (item.purchaseRate ?? 0)) * item.quantity);

export const METRICS = {
  sales: { label: "Sales", money: true, valueOf: (sale) => sale.total },
  bills: { label: "Bills", money: false, valueOf: () => 1 },
  profit: { label: "Profit", money: true, valueOf: saleProfit },
};

export const between = (records, start, end) => records.filter((record) => isWithin(record.date, start, end));

export const bucketTotals = (records, window, origin, valueOf) => {
  const totals = window.buckets.map(() => 0);
  records.forEach((record) => {
    const index = bucketIndex(window, record.date, origin);
    if (index >= 0 && index < totals.length) totals[index] += Number(valueOf(record)) || 0;
  });
  return totals;
};

export const runningTotals = (values, length = values.length) =>
  values.slice(0, length).reduce((running, value) => [...running, (running.at(-1) ?? 0) + value], []);

export const change = (current, previous) => (previous ? (current - previous) / Math.abs(previous) : null);

export const creditOf = (sale) =>
  sale.due ?? sumBy((sale.payments ?? []).filter((payment) => payment.method === "credit"), (payment) => payment.amount);

export const saleTime = (sale) => (isToday(new Date(sale.date)) ? format(new Date(sale.date), "HH:mm") : format(new Date(sale.date), "d MMM"));

export const saleStatus = (sale) => {
  if (sale.type === "return" || sale.total < 0) return { label: "Refund", tone: "danger" };
  if (creditOf(sale) > 0) return { label: "Due", tone: "warning" };
  return { label: "Paid", tone: "success" };
};

export const creditDue = (sales, customerOf, now = new Date()) => {
  const open = sales.filter((sale) => creditOf(sale) > 0);
  const overdue = open.filter((sale) => differenceInCalendarDays(now, new Date(sale.date)) > OVERDUE_DAYS);
  return {
    total: sumBy(open, creditOf),
    parties: new Set(open.map((sale) => customerOf(sale) ?? sale.id)).size,
    overdue: overdue.map((sale) => ({ name: customerOf(sale) ?? billNumber(sale), days: differenceInCalendarDays(now, new Date(sale.date)) })),
    overdueTotal: sumBy(overdue, creditOf),
  };
};

const groupTotals = (entries) =>
  Object.values(
    entries.reduce((groups, entry) => {
      const group = groups[entry.id] ?? { ...entry, quantity: 0, total: 0, bills: 0 };
      group.quantity += entry.quantity ?? 0;
      group.total += entry.total;
      group.bills += entry.bills ?? 0;
      groups[entry.id] = group;
      return groups;
    }, {})
  );

const top = (groups) => sortRecords(groups, { key: "total", direction: "desc" }).slice(0, TOP_LIMIT);

export const topProducts = (sales) =>
  top(
    groupTotals(
      sales.flatMap((sale) =>
        (sale.items ?? []).map((item) => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          total: item.lineTotal ?? (item.finalPrice ?? item.unitPrice) * item.quantity,
        }))
      )
    )
  );

export const topCustomers = (sales, customerOf) =>
  top(
    groupTotals(
      sales
        .filter((sale) => customerOf(sale))
        .map((sale) => ({ id: customerOf(sale), name: customerOf(sale), total: sale.total, bills: 1 }))
    )
  );

const METHOD_ORDER = ["cash", "card", "credit", "mobile", "bank"];

export const paymentSplit = (sales) => {
  const totals = sales
    .flatMap((sale) => sale.payments ?? [])
    .reduce((methods, payment) => ({ ...methods, [payment.method]: (methods[payment.method] ?? 0) + payment.amount }), {});
  const sum = sumBy(Object.values(totals), (amount) => amount);
  return Object.entries(totals)
    .map(([method, amount]) => ({ method, amount, share: sum ? amount / sum : 0 }))
    .sort((a, b) => METHOD_ORDER.indexOf(a.method) - METHOD_ORDER.indexOf(b.method));
};

export const busiestBucket = (values) => values.reduce((best, value, index) => (value > values[best] ? index : best), 0);

export const leadSince = (current, comparison, upto) => {
  const ours = runningTotals(current, upto + 1);
  const theirs = runningTotals(comparison, upto + 1);
  const ahead = ours.at(-1) >= theirs.at(-1);
  let since = upto;
  while (since > 0 && ours[since - 1] >= theirs[since - 1] === ahead && (ours[since - 1] || theirs[since - 1])) since -= 1;
  return { ahead, since };
};
