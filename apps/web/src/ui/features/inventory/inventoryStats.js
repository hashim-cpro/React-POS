import { differenceInCalendarDays, subDays } from "date-fns";

const WINDOW_DAYS = 30;

export const inventoryContext = (sales, bills, now = new Date()) => {
  const since = subDays(now, WINDOW_DAYS);
  const sold30 = {};
  const lastSold = {};
  sales.forEach((sale) => {
    const date = new Date(sale.date);
    (sale.items ?? []).forEach((item) => {
      if (date >= since) sold30[item.id] = (sold30[item.id] ?? 0) + item.quantity;
      if (!lastSold[item.id] || new Date(lastSold[item.id]) < date) lastSold[item.id] = sale.date;
    });
  });
  const supplier = {};
  [...bills]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach((bill) => {
      if (bill.supplier) bill.lines.forEach((line) => (supplier[line.productId] = bill.supplier));
    });
  const dailyRate = Object.fromEntries(Object.entries(sold30).map(([id, quantity]) => [id, quantity / WINDOW_DAYS]));
  return { sold30, lastSold, supplier, dailyRate, now };
};

export const daysUnsold = (product, context) => {
  const last = context.lastSold[product.id] ?? product.createdAt;
  return last ? differenceInCalendarDays(context.now, new Date(last)) : 0;
};
