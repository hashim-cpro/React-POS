import { MoneyError } from "../errors.ts";

export const isPaisa = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value);

export const assertPaisa = (value: number, label = "amount"): number => {
  if (!isPaisa(value)) throw new MoneyError(`${label} must be a whole number of paisa, got ${String(value)}`);
  return value;
};

export const sumPaisa = (values: readonly number[]): number => values.reduce((total, value) => total + assertPaisa(value), 0);
