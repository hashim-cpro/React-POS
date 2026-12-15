import { useMemo } from "react";
import { useSelector } from "react-redux";
import { sumBy } from "../../../lib/math";
import sortRecords from "../../../lib/sort";
import { selectExpenses } from "../expenses/expensesSlice";
import { selectProducts } from "../inventory/inventorySlice";
import { needsRestock } from "../inventory/stock";
import { selectUnpaidBills } from "../purchases/purchasesSlice";
import { selectHeld, selectParties, selectSales } from "../sales/salesSlice";
import { bucketIndex, periodWindow } from "./dashboardPeriod";
import {
  between,
  bucketTotals,
  change,
  creditDue,
  creditOf,
  METRICS,
  paymentSplit,
  runningTotals,
  saleProfit,
  topCustomers,
  topProducts,
} from "./dashboardStats";

const RECENT_LIMIT = 5;

const lastBucket = (window) => Math.min(window.buckets.length - 1, Math.max(0, bucketIndex(window, window.end, window.start)));

const figure = (window, upto, current, previous, valueOf) => {
  const values = bucketTotals(current, window, window.start, valueOf);
  const compared = bucketTotals(previous, window, window.compareStart, valueOf);
  const total = sumBy(current, valueOf);
  const firstActive = values.slice(0, upto + 1).findIndex((value, index) => value || compared[index]);
  const from = Math.max(0, Math.min(firstActive - 1, upto - 1));
  return {
    total,
    change: change(total, sumBy(previous, valueOf)),
    spark: runningTotals(values, upto + 1).slice(from),
    compareSpark: runningTotals(compared, upto + 1).slice(from),
  };
};

export default function useDashboard(period, range, now) {
  const sales = useSelector(selectSales);
  const expenses = useSelector(selectExpenses);
  const products = useSelector(selectProducts);
  const unpaidBills = useSelector(selectUnpaidBills);
  const parties = useSelector(selectParties);
  const held = useSelector(selectHeld);

  return useMemo(() => {
    const names = new Map(parties.map((party) => [party.id, party.name]));
    const customerOf = (sale) => names.get(sale.partyId) ?? sale.customer ?? null;
    const window = periodWindow(period, range, now);
    const upto = lastBucket(window);
    const current = between(sales, window.start, window.end);
    const previous = between(sales, window.compareStart, window.compareEnd);
    const previousFull = between(sales, window.compareStart, window.compareFullEnd);
    const spent = between(expenses, window.start, window.end);
    const spentBefore = between(expenses, window.compareStart, window.compareEnd);

    const chart = Object.fromEntries(
      Object.entries(METRICS).map(([key, metric]) => [
        key,
        {
          current: bucketTotals(current, window, window.start, metric.valueOf),
          comparison: bucketTotals(previousFull, window, window.compareStart, metric.valueOf),
        },
      ])
    );

    const payments = paymentSplit(current);
    const lowStock = sortRecords(products.filter(needsRestock), { key: "quantity", direction: "asc" });

    return {
      window,
      upto,
      kpis: {
        sales: figure(window, upto, current, previous, METRICS.sales.valueOf),
        profit: figure(window, upto, current, previous, saleProfit),
        bills: figure(window, upto, current, previous, METRICS.bills.valueOf),
        expenses: { ...figure(window, upto, spent, spentBefore, (expense) => expense.amount), count: spent.length },
        credit: { ...figure(window, upto, current, previous, creditOf), ...creditDue(sales, customerOf, now) },
      },
      chart,
      lastSale: sortRecords(sales, { key: "date", direction: "desc" })[0],
      recentSales: sortRecords(current, { key: "date", direction: "desc" })
        .slice(0, RECENT_LIMIT)
        .map((sale) => ({ ...sale, customerName: customerOf(sale) ?? "Walk-in" })),
      topProducts: topProducts(current),
      topCustomers: topCustomers(current, customerOf),
      payments,
      cashSales: payments.find((payment) => payment.method === "cash")?.amount ?? 0,
      paidOut: sumBy(spent, (expense) => expense.amount),
      lowStock,
      unpaidBills,
      held,
    };
  }, [period, range, now, sales, expenses, products, unpaidBills, parties, held]);
}
