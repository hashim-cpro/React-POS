import { getHours, isSameDay, subDays } from "date-fns";
import { sumBy } from "../../lib/math";

const OPEN_HOURS = Array.from({ length: 15 }, (_, index) => index + 7);

export const grossProfit = (sales) =>
  sumBy(sales, (sale) => sumBy(sale.items, (item) => (item.finalPrice ?? item.unitPrice) * item.quantity - (item.purchaseRate ?? 0) * item.quantity));

const hourlyTotals = (sales, day) => {
  const totals = new Map(OPEN_HOURS.map((hour) => [hour, 0]));
  sales
    .filter((sale) => isSameDay(new Date(sale.date), day))
    .forEach((sale) => {
      const hour = getHours(new Date(sale.date));
      if (totals.has(hour)) totals.set(hour, totals.get(hour) + sale.total);
    });
  return totals;
};

export const salesByHour = (sales, now = new Date()) => {
  const today = hourlyTotals(sales, now);
  const lastWeek = hourlyTotals(sales, subDays(now, 7));
  return OPEN_HOURS.map((hour) => ({ hour: `${hour}:00`, today: today.get(hour), lastWeek: lastWeek.get(hour) }));
};
