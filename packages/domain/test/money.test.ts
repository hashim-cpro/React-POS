import { describe, expect, it } from "vitest";
import {
  MoneyError,
  assertPaisa,
  basisPointsOf,
  divideRounded,
  formatAmount,
  formatMoney,
  lineAmounts,
  multiplyQuantity,
  parseMoney,
  splitAmount,
  splitProportionally,
  sumPaisa,
  taxInsideInclusive,
  taxOnExclusive,
  unitAmountFor,
} from "../src/index.ts";

describe("parseMoney", () => {
  it.each([
    ["1,234.50", 123_450],
    ["1234", 123_400],
    ["0.5", 50],
    [".05", 5],
    ["Rs 1,000", 100_000],
    ["Rs. 99.99", 9_999],
    ["PKR 12", 1_200],
    ["  7  ", 700],
    ["-25.10", -2_510],
    ["Rs -3", -300],
    ["1,234,567.89", 123_456_789],
    ["10.", 1_000],
  ])("parses %s", (input, paisa) => {
    expect(parseMoney(input)).toEqual({ ok: true, paisa });
  });

  it.each(["", "abc", "1,23", "12,34.5", "1.234", "Rs", "--5", "1 000", "1e5"])("rejects %s", (input) => {
    expect(parseMoney(input).ok).toBe(false);
  });

  it("explains too many decimals", () => {
    expect(parseMoney("1.234")).toEqual({ ok: false, problem: '"1.234" has more than two decimal places' });
  });
});

describe("formatting", () => {
  it.each([
    [123_450, "Rs 1,234.50"],
    [0, "Rs 0.00"],
    [5, "Rs 0.05"],
    [-123_450, "-Rs 1,234.50"],
    [123_456_789, "Rs 1,234,567.89"],
  ])("formats %d with currency", (paisa, text) => {
    expect(formatMoney(paisa)).toBe(text);
  });

  it("formats plain amounts", () => {
    expect(formatAmount(123_450)).toBe("1,234.50");
    expect(formatAmount(-99)).toBe("-0.99");
  });

  it("round trips through parse", () => {
    const parsed = parseMoney(formatMoney(98_765_432));
    expect(parsed).toEqual({ ok: true, paisa: 98_765_432 });
  });

  it("rejects fractional paisa", () => {
    expect(() => formatMoney(1.5)).toThrow(MoneyError);
  });
});

describe("integer guard", () => {
  it("accepts whole paisa", () => {
    expect(assertPaisa(10)).toBe(10);
    expect(sumPaisa([1, 2, 3])).toBe(6);
  });

  it.each([0.1, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 60])("rejects %s with a clear error", (value) => {
    expect(() => assertPaisa(value, "price")).toThrow(/price must be a whole number of paisa/);
  });

  it("rejects non-integers in sums", () => {
    expect(() => sumPaisa([1, 0.5])).toThrow(MoneyError);
  });
});

describe("rounding", () => {
  it("rounds half up, symmetrically for negatives", () => {
    expect(divideRounded(5, 2)).toBe(3);
    expect(divideRounded(4, 3)).toBe(1);
    expect(divideRounded(-5, 2)).toBe(-3);
    expect(divideRounded(5, -2)).toBe(-3);
    expect(divideRounded(7, 2)).toBe(4);
  });

  it("refuses to divide by zero", () => {
    expect(() => divideRounded(1, 0)).toThrow(RangeError);
  });
});

describe("line math", () => {
  it("multiplies quantity by price", () => {
    expect(multiplyQuantity(3, 12_345)).toBe(37_035);
    expect(multiplyQuantity(0, 333)).toBe(0);
  });

  it("rejects quantities that are not whole base units", () => {
    expect(() => multiplyQuantity(1.5, 100)).toThrow(/whole number of base units/);
  });

  it("derives a unit amount", () => {
    expect(unitAmountFor(1_000, 3)).toBe(333);
    expect(unitAmountFor(1_000, 0)).toBe(0);
  });

  it("computes tax from basis points", () => {
    expect(basisPointsOf(10_000, 1_700)).toBe(1_700);
    expect(taxOnExclusive(999, 1_700)).toBe(170);
    expect(taxInsideInclusive(11_700, 1_700)).toBe(1_700);
  });

  it("computes exclusive tax lines", () => {
    expect(lineAmounts({ quantity: 2, unitPrice: 10_000, discountAmount: 1_000, taxBasisPoints: 1_700 })).toEqual({
      grossAmount: 20_000,
      discountAmount: 1_000,
      taxAmount: 3_230,
      lineTotal: 22_230,
    });
  });

  it("computes inclusive tax lines so that total = gross - discount + tax", () => {
    const amounts = lineAmounts({ quantity: 1, unitPrice: 11_700, taxBasisPoints: 1_700, taxInclusive: true });
    expect(amounts).toEqual({ grossAmount: 10_000, discountAmount: 0, taxAmount: 1_700, lineTotal: 11_700 });
    const discounted = lineAmounts({ quantity: 3, unitPrice: 1_000, discountAmount: 100, taxBasisPoints: 1_800, taxInclusive: true });
    expect(discounted.lineTotal).toBe(2_900);
    expect(discounted.grossAmount - discounted.discountAmount + discounted.taxAmount).toBe(discounted.lineTotal);
  });

  it("works without tax or discount", () => {
    expect(lineAmounts({ quantity: 4, unitPrice: 250 })).toEqual({ grossAmount: 1_000, discountAmount: 0, taxAmount: 0, lineTotal: 1_000 });
  });

  it("rejects a discount larger than the line", () => {
    expect(() => lineAmounts({ quantity: 1, unitPrice: 100, discountAmount: 101 })).toThrow(MoneyError);
    expect(() => lineAmounts({ quantity: 1, unitPrice: 100, discountAmount: 0.5 })).toThrow(MoneyError);
  });
});

describe("splitting", () => {
  it("puts the remainder on the last part", () => {
    expect(splitAmount(1_000, 3)).toEqual([333, 333, 334]);
    expect(splitAmount(100, 1)).toEqual([100]);
    expect(splitAmount(2, 4)).toEqual([0, 0, 0, 2]);
    expect(splitAmount(-1_000, 3)).toEqual([-333, -333, -334]);
  });

  it("always adds back to the amount", () => {
    [7, 11, 13].forEach((parts) => expect(splitAmount(123_457, parts).reduce((a, b) => a + b, 0)).toBe(123_457));
  });

  it("rejects bad part counts and fractional amounts", () => {
    expect(() => splitAmount(100, 0)).toThrow(RangeError);
    expect(() => splitAmount(100, 1.5)).toThrow(RangeError);
    expect(() => splitAmount(10.5, 2)).toThrow(MoneyError);
  });

  it("splits proportionally with the remainder last", () => {
    expect(splitProportionally(100, [1, 1, 1])).toEqual([33, 33, 34]);
    expect(splitProportionally(1_000, [200, 800])).toEqual([200, 800]);
    expect(splitProportionally(10, [0, 0])).toEqual([5, 5]);
    expect(splitProportionally(10, [])).toEqual([]);
  });
});
