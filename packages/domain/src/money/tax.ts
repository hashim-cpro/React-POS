import { assertPaisa } from "./paisa.ts";
import { multiplyDivideRounded } from "./rounding.ts";

export const BASIS_POINTS = 10_000;

export const basisPointsOf = (amount: number, basisPoints: number): number =>
  multiplyDivideRounded(amount, assertPaisa(basisPoints, "basis points"), BASIS_POINTS);

export const taxOnExclusive = basisPointsOf;

export const taxInsideInclusive = (amount: number, basisPoints: number): number =>
  multiplyDivideRounded(amount, assertPaisa(basisPoints, "basis points"), BASIS_POINTS + basisPoints);
