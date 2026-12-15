import { assertPaisa } from "./paisa.ts";
import { multiplyDivideRounded } from "./rounding.ts";

export const splitAmount = (amount: number, parts: number): number[] => {
  assertPaisa(amount);
  if (!Number.isSafeInteger(parts) || parts < 1) throw new RangeError("parts must be a positive whole number");
  const share = Math.trunc(amount / parts);
  return Array.from({ length: parts }, (_, index) => (index === parts - 1 ? amount - share * (parts - 1) : share));
};

export const splitProportionally = (amount: number, weights: readonly number[]): number[] => {
  assertPaisa(amount);
  if (weights.length === 0) return [];
  const totalWeight = weights.reduce((total, weight) => total + assertPaisa(weight, "weight"), 0);
  if (totalWeight === 0) return splitAmount(amount, weights.length);
  const shares = weights.map((weight, index) => (index === weights.length - 1 ? 0 : multiplyDivideRounded(amount, weight, totalWeight)));
  const assigned = shares.reduce((total, share) => total + share, 0);
  return shares.map((share, index) => (index === weights.length - 1 ? amount - assigned : share));
};
