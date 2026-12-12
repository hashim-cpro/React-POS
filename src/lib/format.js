import { format } from "date-fns";
import { appConfig } from "../app/config";

const currency = new Intl.NumberFormat(appConfig.locale, {
  style: "currency",
  currency: appConfig.currency,
});

export const formatCurrency = (value) => currency.format(Number(value) || 0);

export const formatPercent = (value) => `${(Number(value) || 0).toFixed(2)}%`;

export const formatDate = (value) => format(new Date(value), "MMM dd, yyyy");

export const formatDateTime = (value) => format(new Date(value), "MMM dd, yyyy HH:mm");

export const toDateInput = (value = new Date()) => format(new Date(value), "yyyy-MM-dd");

export const toMonthInput = (value = new Date()) => format(new Date(value), "yyyy-MM");
