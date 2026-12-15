import { describe, expect, it } from "vitest";
import {
  DOCUMENT_PREFIXES,
  DOCUMENT_TYPES,
  SYSTEM_ACCOUNTS,
  addDays,
  addMonths,
  averageCost,
  creditCheck,
  daysBetween,
  defaultChartOfAccounts,
  defaultExpenseCategories,
  defaultPaymentMethods,
  formatDocumentNumber,
  isIsoDate,
  isValidRowId,
  movementIdFor,
  parseDocumentNumber,
  quantityOnHand,
  voucherIdFor,
  voucherLineIdFor,
} from "../src/index.ts";

describe("chart of accounts", () => {
  const chart = defaultChartOfAccounts();

  it("has one account for every system key", () => {
    SYSTEM_ACCOUNTS.forEach((key) => expect(chart.filter((account) => account.systemKey === key)).toHaveLength(1));
  });

  it("has unique codes and Urdu names", () => {
    expect(new Set(chart.map((account) => account.code)).size).toBe(chart.length);
    expect(chart.every((account) => account.nameUrdu.length > 0)).toBe(true);
  });

  it("files system accounts under the right kinds", () => {
    const kindOf = (key: string) => chart.find((account) => account.systemKey === key)?.kind;
    expect([kindOf("cash"), kindOf("payables"), kindOf("owner_capital"), kindOf("sales"), kindOf("bad_debts")]).toEqual(["asset", "liability", "equity", "income", "expense"]);
  });

  it("offers payment methods that name system accounts", () => {
    const methods = defaultPaymentMethods();
    expect(methods.map((method) => method.name)).toEqual(["Cash", "Bank transfer", "JazzCash", "Easypaisa", "Cheque", "Card", "Return credit"]);
    expect(methods.every((method) => SYSTEM_ACCOUNTS.includes(method.systemKey))).toBe(true);
    expect(methods.find((method) => method.kind === "cheque")?.systemKey).toBe("cheques_in_hand");
  });

  it("offers expense categories backed by expense accounts", () => {
    const codes = new Set(chart.filter((account) => account.kind === "expense").map((account) => account.code));
    expect(defaultExpenseCategories().length).toBeGreaterThan(0);
    expect(defaultExpenseCategories().every((category) => codes.has(category.accountCode))).toBe(true);
  });
});

describe("ids", () => {
  it("derives ids that fit the row id rules", () => {
    const documentId = "a".repeat(26);
    const voucherId = voucherIdFor(documentId);
    [voucherId, voucherLineIdFor(voucherId, 999), movementIdFor(documentId, 9_999_999)].forEach((id) => expect(isValidRowId(id)).toBe(true));
    expect(isValidRowId("a-b")).toBe(false);
    expect(isValidRowId("_a")).toBe(false);
    expect(isValidRowId("a".repeat(37))).toBe(false);
  });
});

describe("dates", () => {
  it("does calendar math in whole days", () => {
    expect(addDays("2026-02-27", 2)).toBe("2026-03-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(daysBetween("2026-01-01", "2027-01-01")).toBe(365);
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-11-30", 3)).toBe("2027-02-28");
  });

  it("validates dates strictly", () => {
    expect(isIsoDate("2026-02-29")).toBe(false);
    expect(isIsoDate("2028-02-29")).toBe(true);
    expect(isIsoDate("2026-1-01")).toBe(false);
    expect(() => addDays("nope", 1)).toThrow(RangeError);
  });
});

describe("averageCost", () => {
  const movement = (date: string, quantity: number, unitCost: number) => ({ date, quantity, unitCost });

  it("weights purchases by quantity", () => {
    expect(averageCost([movement("2026-01-01", 10, 100), movement("2026-01-02", 10, 200)])).toBe(150);
  });

  it("keeps the average when stock goes out", () => {
    expect(averageCost([movement("2026-01-01", 10, 100), movement("2026-01-02", -5, 150), movement("2026-01-03", 5, 400)])).toBe(250);
  });

  it("sorts by date and remembers the last average when stock runs out", () => {
    expect(averageCost([movement("2026-01-02", -10, 0), movement("2026-01-01", 10, 120)])).toBe(120);
  });

  it("restarts from the new cost after negative stock", () => {
    expect(averageCost([movement("2026-01-01", -2, 0), movement("2026-01-02", 5, 300)])).toBe(300);
  });

  it("is zero with no history, rounds half up and rejects fractional quantities", () => {
    expect(averageCost([])).toBe(0);
    expect(averageCost([movement("2026-01-01", 2, 1_000), movement("2026-01-01", 1, 1_001)])).toBe(1_000);
    expect(averageCost([movement("2026-01-01", 1, 1), movement("2026-01-01", 1, 2)])).toBe(2);
    expect(quantityOnHand([{ quantity: 1_500 }, { quantity: -250 }])).toBe(1_250);
    expect(() => quantityOnHand([{ quantity: 1.5 }])).toThrow();
  });
});

describe("creditCheck", () => {
  it("passes within the limit", () => {
    expect(creditCheck(40_000, 10_000, 50_000)).toEqual({ status: "within_limit", balanceAfter: 50_000, headroom: 0 });
  });

  it("flags how far over the limit a sale goes", () => {
    expect(creditCheck(40_000, 20_000, 50_000)).toEqual({ status: "over_limit", balanceAfter: 60_000, overBy: 10_000 });
  });

  it("counts an advance in the party's favour", () => {
    expect(creditCheck(-30_000, 60_000, 50_000)).toEqual({ status: "within_limit", balanceAfter: 30_000, headroom: 20_000 });
  });

  it("has no limit when none is set", () => {
    expect(creditCheck(1_000_000, 1, null)).toEqual({ status: "no_limit", balanceAfter: 1_000_001 });
    expect(creditCheck(0, 0, undefined).status).toBe("no_limit");
  });

  it("rejects fractional amounts", () => {
    expect(() => creditCheck(0.5, 0, 10)).toThrow();
  });
});

describe("document numbers", () => {
  it("formats and parses numbers", () => {
    expect(formatDocumentNumber("S", "T1", 42)).toBe("S-T1-00042");
    expect(formatDocumentNumber("P", "T2", 1_234_567)).toBe("P-T2-1234567");
    expect(parseDocumentNumber("S-T1-00042")).toEqual({ prefix: "S", devicePrefix: "T1", sequence: 42 });
    expect(parseDocumentNumber(formatDocumentNumber("SR", "K9", 7))).toEqual({ prefix: "SR", devicePrefix: "K9", sequence: 7 });
  });

  it("rejects malformed numbers and prefixes", () => {
    expect(parseDocumentNumber("S-T1")).toBeNull();
    expect(parseDocumentNumber("S-T1-00000")).toBeNull();
    expect(parseDocumentNumber("S-T-1-00001")).toBeNull();
    expect(() => formatDocumentNumber("S-", "T1", 1)).toThrow(RangeError);
    expect(() => formatDocumentNumber("S", "T1", 0)).toThrow(RangeError);
  });

  it("has a distinct prefix for every document type", () => {
    const prefixes = DOCUMENT_TYPES.map((type) => DOCUMENT_PREFIXES[type]);
    expect(new Set(prefixes).size).toBe(DOCUMENT_TYPES.length);
  });
});
