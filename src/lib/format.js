import { format, isSameYear, isToday, isYesterday } from "date-fns";
import { appConfig } from "../app/config";

export const MINUS = "−";

const toNumber = (value) => (typeof value === "number" && !Number.isNaN(value) ? value : 0);

export const formatAmount = (value) => {
  const amount = toNumber(value);
  const digits = Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return amount < 0 ? `${MINUS}${digits}` : digits;
};

export const formatMoney = (value) => `${appConfig.currencySymbol}${formatAmount(value)}`;

export const formatPercent = (value) => `${Math.round(toNumber(value))}%`;

export const formatDay = (value) => {
  const date = new Date(value);
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, isSameYear(date, new Date()) ? "d MMM" : "d MMM yyyy");
};

export const formatDateTime = (value) => `${formatDay(value)}, ${format(new Date(value), "HH:mm")}`;

export const formatTimestamp = (value) => format(new Date(value), "d MMM yyyy, HH:mm:ss");

export const formatMonth = (value) => format(new Date(value), "MMMM yyyy");

export const toDateInput = (value = new Date()) => format(new Date(value), "yyyy-MM-dd");

export const toMonthInput = (value = new Date()) => format(new Date(value), "yyyy-MM");

export const countLabel = (count, singular, plural = `${singular}s`) => `${count.toLocaleString("en-US")} ${count === 1 ? singular : plural}`;
