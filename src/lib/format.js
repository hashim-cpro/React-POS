import { format } from "date-fns";
import { appConfig } from "../app/config";

export const formatAmount = (value) => (typeof value === "number" && !Number.isNaN(value) ? value.toFixed(2) : "0.00");

export const formatMoney = (value) => `${appConfig.currencySymbol}${formatAmount(value)}`;

export const formatDate = (value) => format(new Date(value), "MMM dd, yyyy");

export const formatDateTime = (value) => format(new Date(value), "MMM dd, yyyy HH:mm");

export const formatTimestamp = (value) => format(new Date(value), "MMM dd, yyyy HH:mm:ss");

export const toDateInput = (value = new Date()) => format(new Date(value), "yyyy-MM-dd");

export const toMonthInput = (value = new Date()) => format(new Date(value), "yyyy-MM");
