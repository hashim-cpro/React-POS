import { MoneyError } from "../errors.ts";
import { assertPaisa } from "./paisa.ts";
import { divideRounded } from "./rounding.ts";

export const isValidQuantity = (quantity: number): boolean => Number.isSafeInteger(quantity);

export const assertQuantity = (quantity: number): number => {
  if (!isValidQuantity(quantity)) throw new MoneyError(`Quantity ${String(quantity)} must be a whole number of base units`);
  return quantity;
};

export const multiplyQuantity = (quantity: number, unitAmount: number): number => assertPaisa(assertQuantity(quantity) * assertPaisa(unitAmount, "unit amount"), "line amount");

export const unitAmountFor = (totalAmount: number, quantity: number): number => (assertQuantity(quantity) === 0 ? 0 : divideRounded(assertPaisa(totalAmount), quantity));
