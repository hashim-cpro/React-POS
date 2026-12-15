import { describe, expect, it } from "vitest";
import { ageing, bucketFor, compareStatement, partyAccountIds, partyBalance, statement, unpaidDocuments, type VoucherLine } from "../src/index.ts";
import { context } from "./fixtures.ts";

const accounts = partyAccountIds(context);

const line = (id: string, date: string, debit: number, credit: number, overrides: Partial<VoucherLine> = {}): VoucherLine => ({
  id: `${id}_1`,
  voucherId: id,
  accountId: "acc_payables",
  partyId: "sup",
  debit,
  credit,
  date,
  reference: id,
  position: 1,
  ...overrides,
});

const lines: VoucherLine[] = [
  line("v_p2", "2026-02-10", 0, 20_000),
  line("v_p1", "2026-01-05", 0, 50_000),
  line("v_pay1", "2026-02-20", 30_000, 0),
  line("v_p3", "2026-03-15", 0, 10_000),
  line("v_ret", "2026-03-16", 2_000, 0),
  line("v_other", "2026-02-01", 0, 99_000, { partyId: "someone" }),
  line("v_noise", "2026-02-01", 0, 99_000, { accountId: "acc_inventory" }),
];

describe("partyBalance", () => {
  it("is negative when we owe the party", () => {
    expect(partyBalance(lines, "sup", accounts)).toBe(-48_000);
  });

  it("is positive when the party owes us and zero for strangers", () => {
    expect(partyBalance([line("v_s", "2026-01-01", 5_000, 0, { accountId: "acc_receivables" })], "sup", accounts)).toBe(5_000);
    expect(partyBalance(lines, "nobody", accounts)).toBe(0);
  });

  it("includes advance accounts", () => {
    expect(partyBalance([line("v_a", "2026-01-01", 0, 7_000, { accountId: "acc_customer_advances" })], "sup", accounts)).toBe(-7_000);
  });
});

describe("statement", () => {
  const vouchers = [{ id: "v_p2", sourceTable: "purchases", sourceId: "p2", kind: "purchase" as const }];

  it("gives the opening balance, dated entries with a running balance and the closing balance", () => {
    const result = statement(lines, "sup", accounts, "2026-02-01", "2026-03-15", vouchers);
    expect(result.openingBalance).toBe(-50_000);
    expect(result.entries.map((entry) => [entry.date, entry.debit, entry.credit, entry.runningBalance])).toEqual([
      ["2026-02-10", 0, 20_000, -70_000],
      ["2026-02-20", 30_000, 0, -40_000],
      ["2026-03-15", 0, 10_000, -50_000],
    ]);
    expect(result.closingBalance).toBe(-50_000);
    expect(result.totalDebit).toBe(30_000);
    expect(result.totalCredit).toBe(30_000);
    expect(result.entries[0]).toMatchObject({ sourceTable: "purchases", sourceId: "p2", voucherKind: "purchase", reference: "v_p2" });
  });

  it("matches the party balance when it covers all time", () => {
    expect(statement(lines, "sup", accounts, "2000-01-01", "2100-01-01").closingBalance).toBe(partyBalance(lines, "sup", accounts));
  });

  it("orders entries on the same day by voucher and position", () => {
    const sameDay = [line("v_b", "2026-01-01", 1, 0), line("v_a", "2026-01-01", 2, 0, { id: "v_a_2", position: 2 }), line("v_a", "2026-01-01", 3, 0)];
    expect(statement(sameDay, "sup", accounts, "2026-01-01", "2026-01-01").entries.map((entry) => entry.lineId)).toEqual(["v_a_1", "v_a_2", "v_b_1"]);
  });

  it("is empty for a period with no activity", () => {
    const result = statement(lines, "sup", accounts, "2027-01-01", "2027-12-31");
    expect(result.entries).toEqual([]);
    expect(result.openingBalance).toBe(result.closingBalance);
  });
});

describe("unpaidDocuments", () => {
  const documents = [
    { targetTable: "purchases" as const, targetId: "p1", number: "P-1", reference: "bill 11", partyId: "sup", date: "2026-01-05", amount: 50_000 },
    { targetTable: "purchases" as const, targetId: "p2", number: "P-2", partyId: "sup", date: "2026-02-10", dueDate: "2026-02-20", amount: 20_000 },
    { targetTable: "purchases" as const, targetId: "p3", number: "P-3", partyId: "sup", date: "2026-03-15", amount: 10_000 },
  ];
  const allocations = [
    { targetTable: "purchases" as const, targetId: "p1", amount: 30_000 },
    { targetTable: "purchases" as const, targetId: "p3", amount: 10_000 },
  ];

  it("lists open documents with paid, remaining, age and overdue days, honouring terms", () => {
    const result = unpaidDocuments(documents, allocations, "2026-04-01", { sup: 60 });
    expect(result.map((document) => [document.targetId, document.paid, document.remaining, document.ageDays, document.dueOn, document.overdueDays])).toEqual([
      ["p1", 30_000, 20_000, 86, "2026-03-06", 26],
      ["p2", 0, 20_000, 50, "2026-02-20", 40],
    ]);
  });

  it("is never overdue before the due date", () => {
    const result = unpaidDocuments(documents, [], "2026-04-01", { sup: 180 });
    expect(result.map((document) => [document.targetId, document.dueOn, document.overdueDays])).toEqual([
      ["p1", "2026-07-04", 0],
      ["p2", "2026-02-20", 40],
      ["p3", "2026-09-11", 0],
    ]);
  });
});

describe("ageing", () => {
  it("buckets by days past the due date", () => {
    expect([-1, 0, 30, 31, 60, 61, 90, 91].map(bucketFor)).toEqual(["notDue", "days0To30", "days0To30", "days31To60", "days31To60", "days61To90", "days61To90", "over90"]);
  });

  it("honours each party's terms and keeps a per-party breakdown", () => {
    const items = [
      { partyId: "sup", date: "2026-01-01", remaining: 100 },
      { partyId: "cust", date: "2026-01-01", remaining: 200 },
      { partyId: "cust", date: "2026-03-01", dueDate: "2026-03-20", remaining: 50 },
      { date: "2025-10-01", remaining: 7 },
      { partyId: "cust", date: "2026-03-25", termsDays: 7, remaining: 3 },
    ];
    const result = ageing(items, "2026-04-01", { sup: 180, cust: 15 });
    expect(result.total).toEqual({ notDue: 100, days0To30: 53, days31To60: 0, days61To90: 200, over90: 7, total: 360 });
    expect(result.byParty.sup).toEqual({ notDue: 100, days0To30: 0, days31To60: 0, days61To90: 0, over90: 0, total: 100 });
    expect(result.byParty.cust?.days61To90).toBe(200);
  });

  it("does not flag a 180-day supplier bill until the terms run out", () => {
    const item = { partyId: "sup", date: "2026-01-01", remaining: 1_000 };
    expect(ageing([item], "2026-06-29", { sup: 180 }).total.notDue).toBe(1_000);
    expect(ageing([item], "2026-06-30", { sup: 180 }).total.days0To30).toBe(1_000);
  });
});

describe("compareStatement", () => {
  const ours = statement(
    lines,
    "sup",
    accounts,
    "2026-01-01",
    "2026-03-31",
    ["p1", "p2", "pay1", "p3", "ret"].map((id) => ({ id: `v_${id}`, sourceTable: id.startsWith("p") && id !== "pay1" ? "purchases" : "payments", sourceId: id, kind: "purchase" as const })),
  );

  it("reports a zero difference when the claim matches", () => {
    const result = compareStatement(ours, -48_000, []);
    expect(result.difference).toBe(0);
    expect(result.unchecked).toHaveLength(5);
  });

  it("marks each document and explains the difference", () => {
    const result = compareStatement(ours, -61_000, [
      { sourceId: "p1", theirAmount: -50_000 },
      { sourceId: "p2", theirAmount: -21_000, note: "freight added" },
      { sourceId: "ret", theirAmount: null },
      { reference: "their bill 77", theirAmount: -10_000 },
    ]);
    expect(result.lines.map((entry) => [entry.mark, entry.ourAmount, entry.theirAmount])).toEqual([
      ["matched", -50_000, -50_000],
      ["amount_differs", -20_000, -21_000],
      ["missing_theirs", 2_000, undefined],
      ["missing_ours", undefined, -10_000],
    ]);
    expect(result.difference).toBe(-13_000);
    expect(result.explained).toBe(-13_000);
    expect(result.unexplained).toBe(0);
    expect(result.lines[1]).toMatchObject({ sourceTable: "purchases", sourceId: "p2", note: "freight added" });
    expect(result.unchecked.map((document) => document.sourceId)).toEqual(["pay1", "p3"]);
  });

  it("leaves an unexplained gap when marks do not cover it", () => {
    expect(compareStatement(ours, -50_000, []).unexplained).toBe(-2_000);
  });
});
