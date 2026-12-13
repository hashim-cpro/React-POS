import { describe, expect, it } from "vitest";
import { decodeRow, encodeCreate, encodePatch, findCorruption } from "../codec";
import { SyncValidationError } from "../errors";
import { COLUMNS, RECORD_TABLE_IDS } from "../schema";

const DATE = "2026-12-13T10:00:00.000Z";

const SAMPLES = {
  products: { name: "Green tea", sku: "TEA-1", retailPrice: 5.5, purchaseRate: 3, quantity: 12, category: "Drinks", custom: { colour: "green" }, shelf: "A3" },
  stock_moves: { productId: "p1", delta: -2, reason: "Damaged", date: DATE, name: "Green tea", before: 12 },
  parties: { name: "Ali", phone: "0300", wholesale: true, balance: 20, discount: 5, termsDays: 30, notes: "Pays monthly" },
  sales: { type: "sale", billType: "retail", date: DATE, items: [{ id: "p1", quantity: 2, price: 5.5 }], total: 11, payments: [{ method: "cash", amount: 11 }], due: 0, credit: { amount: 2 } },
  purchases: { supplier: "Acme", date: DATE, lines: [{ productId: "p1", quantity: 10, cost: 3 }], total: 30, payment: "paid", paid: 30, freight: 0, invoiceNo: "INV-7" },
  expenses: { amount: 40, category: "Rent", date: DATE, description: "December", paidFrom: "Cash", repeats: "monthly" },
  drafts: { items: [{ id: "p1", quantity: 1 }], total: 5.5, partyName: "Ali", priceList: "wholesale" },
};

const asRow = (table, data) => ({ ...data, storeId: "s1", $id: "row1", $tableId: table, $createdAt: DATE, $updatedAt: DATE });

const validationProblems = (action) => {
  try {
    action();
  } catch (error) {
    if (error instanceof SyncValidationError) return error.problems.join("; ");
    throw error;
  }
  return null;
};

describe("normalization", () => {
  it.each(RECORD_TABLE_IDS)("%s round-trips through a row unchanged", (table) => {
    const record = SAMPLES[table];
    const decoded = decodeRow(table, asRow(table, encodeCreate(table, record)));
    expect(decoded).toEqual({ ...record, id: "row1", createdAt: DATE, updatedAt: DATE });
  });

  it.each(RECORD_TABLE_IDS)("%s encodes only real columns of the right type", (table) => {
    const data = encodeCreate(table, SAMPLES[table]);
    Object.entries(data).forEach(([key, value]) => {
      const column = COLUMNS[table][key];
      expect(column, key).toBeDefined();
      if (["integer", "double"].includes(column.type)) expect(Number.isFinite(value), key).toBe(true);
      if (["varchar", "text", "mediumtext"].includes(column.type) && value !== null) expect(value.length).toBeLessThanOrEqual(column.size ?? Infinity);
      if (column.elements?.length) expect(column.elements).toContain(value);
    });
  });
});

describe("rejecting bad data", () => {
  it.each([
    ["a NaN price", "products", { ...SAMPLES.products, retailPrice: Number.NaN }, /retailPrice must be a number/],
    ["an infinite amount", "expenses", { ...SAMPLES.expenses, amount: Infinity }, /amount must be a number/],
    ["a fractional whole number", "parties", { ...SAMPLES.parties, termsDays: 2.5 }, /termsDays must be a whole number/],
    ["text that is too long", "products", { ...SAMPLES.products, name: "x".repeat(300) }, /name is too long \(300 of 255/],
    ["an invalid date", "expenses", { ...SAMPLES.expenses, date: "not a date" }, /date must be a valid date/],
    ["an unknown enum value", "sales", { ...SAMPLES.sales, type: "gift" }, /type must be one of sale, return/],
    ["a field the table doesn't have", "expenses", { ...SAMPLES.expenses, colour: "red" }, /colour isn't a field/],
    ["a missing required field", "expenses", { amount: 4, date: DATE }, /category is required/],
    ["a bill number from the client", "sales", { ...SAMPLES.sales, number: 1005 }, /number is set by the server/],
    ["extra data larger than its column", "stock_moves", { ...SAMPLES.stock_moves, name: "x".repeat(400) }, /note is too large/],
  ])("rejects %s", (_, table, record, problem) => {
    expect(validationProblems(() => encodeCreate(table, record))).toMatch(problem);
  });

  it.each([
    ["a stock quantity", "products", { quantity: 4 }, /quantity can only be changed through its own action/],
    ["a customer balance", "parties", { balance: 0 }, /balance can only be changed/],
    ["a stock move", "stock_moves", { delta: 3 }, /can't be edited, only undone/],
  ])("refuses to patch %s directly", (_, table, changes, problem) => {
    expect(validationProblems(() => encodePatch(table, changes, {}))).toMatch(problem);
  });

  it("never truncates text to make it fit", () => {
    expect(() => encodeCreate("products", { ...SAMPLES.products, sku: "s".repeat(65) })).toThrow(SyncValidationError);
  });
});

describe("patches", () => {
  it("sends only the given columns", () => {
    expect(encodePatch("products", { retailPrice: 6 }).data).toEqual({ retailPrice: 6 });
  });

  it("merges extra fields into what the server already has", () => {
    const { data } = encodePatch("products", { colour: "blue", shelf: undefined }, { shelf: "A3", size: "L" });
    expect(JSON.parse(data.extra)).toEqual({ size: "L", colour: "blue" });
  });

  it("clears a column with null", () => {
    expect(encodePatch("expenses", { description: null }).data).toEqual({ description: null });
  });
});

describe("damaged rows", () => {
  it("decodes with safe fallbacks and names the damaged columns", () => {
    const row = asRow("sales", { ...encodeCreate("sales", SAMPLES.sales), items: "{broken", extra: "nope" });
    expect(decodeRow("sales", row)).toMatchObject({ items: [], total: 11 });
    expect(findCorruption("sales", row)).toEqual(["items", "extra"]);
  });
});
