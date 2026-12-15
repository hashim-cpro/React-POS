import { assertPaisa } from "./paisa.ts";

const roundedQuotient = (top: bigint, bottom: bigint): number => {
  if (bottom === 0n) throw new RangeError("Cannot divide by zero");
  const negative = top < 0n !== bottom < 0n;
  const absoluteTop = top < 0n ? -top : top;
  const absoluteBottom = bottom < 0n ? -bottom : bottom;
  const rounded = (absoluteTop * 2n + absoluteBottom) / (absoluteBottom * 2n);
  const result = Number(negative ? -rounded : rounded);
  return assertPaisa(result, "result");
};

export const divideRounded = (numerator: number, denominator: number): number =>
  roundedQuotient(BigInt(assertPaisa(numerator, "numerator")), BigInt(assertPaisa(denominator, "denominator")));

export const multiplyDivideRounded = (value: number, multiplier: number, divisor: number): number =>
  roundedQuotient(BigInt(assertPaisa(value, "value")) * BigInt(assertPaisa(multiplier, "multiplier")), BigInt(assertPaisa(divisor, "divisor")));
