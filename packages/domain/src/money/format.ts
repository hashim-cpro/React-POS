import { assertPaisa } from "./paisa.ts";

const CURRENCY_LABEL = "Rs";

const group = (digits: string): string => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const unsigned = (paisa: number): string => {
  const absolute = Math.abs(paisa);
  return `${group(String(Math.floor(absolute / 100)))}.${String(absolute % 100).padStart(2, "0")}`;
};

const sign = (paisa: number): string => (paisa < 0 ? "-" : "");

export const formatAmount = (paisa: number): string => `${sign(assertPaisa(paisa))}${unsigned(paisa)}`;

export const formatMoney = (paisa: number): string => `${sign(assertPaisa(paisa))}${CURRENCY_LABEL} ${unsigned(paisa)}`;
