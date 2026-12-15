import { describe, expect, it } from "vitest";
import {
  InvariantError,
  allocationProblems,
  assertAllocationsWithinOwed,
  assertBalanced,
  balanceProblems,
  integerProblems,
  validateDocument,
  type InstalmentPlan,
  type PaymentDocument,
  type PostableDocument,
  type ValidationContext,
} from "../src/index.ts";
import { context, header, purchase, purchaseLine, sale, saleLine } from "./fixtures.ts";

const problemsOf = (document: PostableDocument, extra: Partial<ValidationContext> = {}): string[] => {
  const result = validateDocument(document, { ...context, ...extra });
  return result.ok ? [] : result.problems;
};

describe("invariant checks", () => {
  it("accepts a balanced voucher", () => {
    expect(balanceProblems([{ debit: 10, credit: 0 }, { debit: 0, credit: 10 }])).toEqual([]);
    expect(() => assertBalanced([{ debit: 10, credit: 0 }, { debit: 0, credit: 10 }])).not.toThrow();
  });

  it("rejects an unbalanced voucher", () => {
    expect(balanceProblems([{ debit: 10, credit: 0 }, { debit: 0, credit: 9 }])).toEqual(["debits (10) do not equal credits (9)"]);
    expect(() => assertBalanced([{ debit: 10, credit: 0 }])).toThrow(InvariantError);
  });

  it("rejects fractions, negatives and two-sided lines", () => {
    expect(balanceProblems([{ debit: 1.5, credit: 0 }, { debit: 0, credit: 1.5 }])).toHaveLength(2);
    expect(balanceProblems([{ debit: -5, credit: 0 }, { debit: 0, credit: -5 }])).toEqual(["line 1 has a negative amount", "line 2 has a negative amount"]);
    expect(balanceProblems([{ debit: 5, credit: 5 }])).toEqual(["line 1 has both a debit and a credit"]);
  });

  it("reports non-integer amounts by label", () => {
    expect(integerProblems({ total: 1.25, tax: 3, note: null })).toEqual(["total must be a whole number of paisa, got 1.25"]);
  });

  it("keeps allocations within what each target owes and within the payment", () => {
    const targets = [{ targetTable: "sales", targetId: "s1", owed: 500 }];
    expect(allocationProblems([{ targetTable: "sales", targetId: "s1", amount: 500 }], targets, 500)).toEqual([]);
    expect(allocationProblems([{ targetTable: "sales", targetId: "s1", amount: 300 }, { targetTable: "sales", targetId: "s1", amount: 300 }], targets, 1_000)).toEqual([
      "allocation to sales:s1 (600) is more than it still owes (500)",
    ]);
    expect(allocationProblems([{ targetTable: "sales", targetId: "s1", amount: 400 }], targets, 300)).toEqual(["allocations (400) are more than the payment (300)"]);
    expect(allocationProblems([{ targetTable: "sales", targetId: "s9", amount: 1 }], targets, 300)).toEqual(["sales:s9 is not an open document for this party"]);
    expect(allocationProblems([{ targetTable: "sales", targetId: "s1", amount: 0 }], targets, 300)).toEqual(["allocation to sales:s1 must be more than zero"]);
    expect(() => assertAllocationsWithinOwed([{ targetTable: "sales", targetId: "s1", amount: 501 }], targets, 1_000)).toThrow(InvariantError);
  });
});

describe("validating sales", () => {
  const document = (overrides: Partial<Extract<PostableDocument, { table: "sales" }>> = {}): PostableDocument => ({
    table: "sales",
    header: sale(),
    lines: [saleLine()],
    tenders: [{ id: "t1", saleId: "sale_1", methodId: "pm_cash", amount: 100_000 }],
    ...overrides,
  });

  it("accepts a correct sale", () => {
    expect(problemsOf(document())).toEqual([]);
  });

  it("requires a walk-in sale to be fully paid", () => {
    expect(problemsOf(document({ header: sale({ paidAmount: 60_000 }), tenders: [{ id: "t1", saleId: "sale_1", methodId: "pm_cash", amount: 60_000 }] }))).toEqual([
      "a sale without a party must be paid in full",
    ]);
  });

  it("rejects tenders above the total and a wrong paid amount", () => {
    const problems = problemsOf(document({ header: sale({ partyId: "c1", paidAmount: 100_000 }), tenders: [{ id: "t1", saleId: "sale_1", methodId: "pm_cash", amount: 120_000 }] }));
    expect(problems).toContain("payments (120000) cannot be more than the total (100000)");
    expect(problems).toContain("paid amount (100000) must equal the payments (120000)");
  });

  it("checks totals against lines", () => {
    expect(problemsOf(document({ header: sale({ subtotal: 90_000, total: 90_000, paidAmount: 90_000 }), tenders: [{ id: "t1", saleId: "sale_1", methodId: "pm_cash", amount: 90_000 }] }))).toContain(
      "subtotal (90000) must equal the lines before discount and tax (100000)",
    );
    expect(problemsOf(document({ header: sale({ total: 99_000 }) }))).toContain("total (99000) must equal subtotal minus discount plus tax");
  });

  it("rejects fractional money, bad quantities and empty documents", () => {
    expect(problemsOf(document({ header: sale({ total: 100_000.5 }) }))).toContain("total must be a whole number of paisa, got 100000.5");
    expect(problemsOf(document({ lines: [saleLine({ quantity: 0, baseQuantity: 0 })] }))).toContain("line 1 quantity must be more than zero");
    expect(problemsOf(document({ lines: [saleLine({ baseQuantity: 3 })] }))).toContain("line 1 base quantity must equal quantity times unit factor");
    expect(problemsOf(document({ lines: [] }))).toContain("the document must have at least one line");
  });

  it("rejects bad ids, dates and lines from another sale", () => {
    expect(problemsOf(document({ header: sale({ id: "bad-id" }) }))).toContain('document id "bad-id" must be 1 to 26 letters, digits or underscores');
    expect(problemsOf(document({ header: sale({ id: "a".repeat(27) }) }))[0]).toMatch(/document id/);
    expect(problemsOf(document({ header: sale({ date: "2026-02-30" }) }))).toContain("date must be a YYYY-MM-DD date");
    expect(problemsOf(document({ lines: [saleLine({ saleId: "other" })] }))).toContain("line 1 does not belong to this document");
  });

  it("reports missing accounts instead of throwing", () => {
    expect(problemsOf(document(), { accounts: {} })).toEqual(['No account is set up for the system key "sales"']);
  });
});

describe("validating purchases and returns", () => {
  it("accepts a purchase with freight in the total", () => {
    expect(problemsOf({ table: "purchases", header: purchase({ freightAmount: 1_000, total: 201_000 }), lines: [purchaseLine()], tenders: [] })).toEqual([]);
  });

  it("requires the supplier and the freight in the total", () => {
    const problems = problemsOf({ table: "purchases", header: purchase({ partyId: "", freightAmount: 1_000 }), lines: [purchaseLine()], tenders: [] });
    expect(problems).toContain("supplier is required");
    expect(problems).toContain("total (200000) must equal subtotal minus discount plus tax plus freight");
  });

  it("requires a refund method and caps the refund", () => {
    const base = { id: "ret_1", ...header, locationId: "loc", subtotal: 50_000, discountAmount: 0, taxAmount: 0, total: 50_000, partyId: "c1" };
    const lines = [{ ...saleLine({ id: "rl", lineTotal: 50_000, quantity: 1, baseQuantity: 1 }), returnId: "ret_1" }];
    expect(problemsOf({ table: "sale_returns", header: { ...base, refundAmount: 10_000 }, lines })).toContain("refund method is required");
    expect(problemsOf({ table: "sale_returns", header: { ...base, refundAmount: 60_000, refundMethodId: "pm_cash" }, lines })).toContain("refund cannot be more than the total");
    expect(problemsOf({ table: "sale_returns", header: { ...base, refundAmount: 0 }, lines })).toEqual([]);
  });
});

describe("validating payments", () => {
  const payment = (allocations: PaymentDocument["allocations"], overrides: Partial<PaymentDocument["header"]> = {}): PaymentDocument => ({
    table: "payments",
    header: { id: "pay_1", ...header, direction: "received", partyId: "c1", methodId: "pm_cash", amount: 1_000, ...overrides },
    allocations,
  });
  const allocation = (targetId: string, amount: number) => ({ id: `a_${targetId}`, paymentId: "pay_1", targetTable: "sales" as const, targetId, amount });
  const openTargets = [
    { targetTable: "sales" as const, targetId: "s1", date: "2026-01-01", owed: 600, partyId: "c1" },
    { targetTable: "sales" as const, targetId: "s2", date: "2026-01-02", owed: 600, partyId: "someone_else" },
  ];

  it("accepts an unallocated payment as an advance", () => {
    expect(problemsOf(payment([]))).toEqual([]);
  });

  it("accepts allocations within what is owed", () => {
    expect(problemsOf(payment([allocation("s1", 600)]), { openTargets })).toEqual([]);
  });

  it("rejects over-allocation, other parties' documents and missing targets", () => {
    expect(problemsOf(payment([allocation("s1", 700)]), { openTargets })).toEqual(["allocation to sales:s1 (700) is more than it still owes (600)"]);
    expect(problemsOf(payment([allocation("s2", 100)]), { openTargets })).toEqual(["sales:s2 is not an open document for this party"]);
    expect(problemsOf(payment([allocation("s1", 100)]))).toEqual(["open documents are needed to check the allocations"]);
  });

  it("rejects a zero amount and a cheque payment made without its cheque", () => {
    expect(problemsOf(payment([], { amount: 0 }))).toEqual(["amount must be more than zero"]);
    expect(problemsOf(payment([], { direction: "made", methodId: "pm_cheque" }))).toEqual(["a cheque payment needs its cheque"]);
  });
});

describe("validating other documents", () => {
  it("checks expenses", () => {
    const base = { id: "e1", ...header, categoryId: "cat_rent", amount: 1_000, taxAmount: 0 };
    expect(problemsOf({ table: "expenses", header: { ...base, methodId: "pm_cash" } })).toEqual([]);
    expect(problemsOf({ table: "expenses", header: base })).toEqual(["an expense needs a payment method or a party to owe"]);
    expect(problemsOf({ table: "expenses", header: { ...base, methodId: "pm_cash", taxAmount: 2_000 } })).toEqual(["tax cannot be more than the amount"]);
    expect(problemsOf({ table: "expenses", header: { ...base, methodId: "pm_cash", categoryId: "cat_unknown" } })).toEqual(['Expense category "cat_unknown" has no account']);
  });

  it("checks opening balances", () => {
    expect(problemsOf({ table: "opening_balances", header: { id: "o1", ...header, partyId: "c1", side: "receivable", amount: -5 } })).toEqual(["amount must be more than zero"]);
  });

  it("checks journal entries", () => {
    const line = (id: string, debit: number, credit: number) => ({ id, entryId: "j1", accountId: "acc_cash", debit, credit });
    const journal = (lines: ReturnType<typeof line>[]): PostableDocument => ({ table: "journal_entries", header: { id: "j1", ...header, kind: "general" }, lines });
    expect(problemsOf(journal([line("a", 5, 0), line("b", 0, 5)]))).toEqual([]);
    expect(problemsOf(journal([line("a", 5, 0)]))).toContain("a journal entry needs at least two lines");
    expect(problemsOf(journal([line("a", 5, 0), line("b", 0, 4)]))).toEqual(["debits (5) do not equal credits (4)"]);
    expect(problemsOf(journal([line("a", 5, 5), line("b", 0, 0)]))).toContain("line 2 must have either a debit or a credit");
  });

  it("checks cheque transitions", () => {
    const event = (event: "cleared" | "deposited", status: "in_hand" | "cleared"): PostableDocument => ({
      table: "cheque_events",
      header: { id: "ce1", ...header, chequeId: "chq", event, chargeAmount: 0 },
      cheque: { id: "chq", direction: "received", partyId: "c1", bankName: "MCB", chequeNumber: "1", chequeDate: "2026-03-01", amount: 100, status },
    });
    expect(problemsOf(event("cleared", "in_hand"))).toEqual([]);
    expect(problemsOf(event("cleared", "cleared"))).toEqual(["a cheque that is cleared cannot be cleared"]);
    expect(problemsOf(event("deposited", "in_hand"))).toEqual([]);
  });

  it("checks instalment plans against their dues", () => {
    const plan: InstalmentPlan = { id: "ip1", ...header, partyId: "c1", cashPrice: 100_000, markupAmount: 20_000, downPayment: 30_000, totalAmount: 120_000, instalmentCount: 3, frequency: "monthly", firstDueDate: "2026-04-01" };
    const dues = [30_000, 30_000, 30_000].map((amount, index) => ({ id: `d${index}`, planId: "ip1", sequence: index + 1, dueDate: "2026-04-01", amount }));
    expect(problemsOf({ table: "instalment_plans", header: plan, dues })).toEqual([]);
    expect(problemsOf({ table: "instalment_plans", header: { ...plan, totalAmount: 110_000 }, dues })).toContain("total must equal cash price plus markup");
    expect(problemsOf({ table: "instalment_plans", header: plan, dues: dues.slice(1) })).toContain("there must be 3 instalments, got 2");
  });

  it("checks cash counts and movements", () => {
    expect(problemsOf({ table: "cash_counts", header: { id: "c1", ...header, sessionId: "s", expectedAmount: 100, countedAmount: 90, differenceAmount: 10 } })).toEqual([
      "difference must equal counted minus expected",
    ]);
    expect(problemsOf({ table: "cash_movements", header: { id: "m1", ...header, direction: "in", amount: 100, accountId: "acc_cash" } })).toEqual(["the other account cannot be the cash account"]);
  });

  it("checks stock documents", () => {
    expect(problemsOf({ table: "stock_adjustments", header: { id: "a1", ...header, locationId: "l", reason: "loss" }, lines: [{ id: "x", adjustmentId: "a1", itemId: "i", quantity: 0, unitCost: 1 }] })).toEqual([
      "line 1 quantity cannot be zero",
    ]);
    expect(problemsOf({ table: "stock_counts", header: { id: "c1", ...header, locationId: "l" }, lines: [{ id: "x", countId: "c1", itemId: "i", expectedQuantity: 1, countedQuantity: -1, unitCost: 1 }] })).toEqual([
      "line 1 counted quantity cannot be negative",
    ]);
    expect(problemsOf({ table: "transfers", header: { id: "t1", ...header, fromLocationId: "l", toLocationId: "l" }, lines: [{ id: "x", transferId: "t1", itemId: "i", quantity: 1, unitCost: 1 }] })).toEqual([
      "a transfer must move stock between two different locations",
    ]);
  });
});

describe("validating quantities", () => {
  it("requires whole base units", () => {
    const result = validateDocument({ table: "sales", header: sale(), lines: [saleLine({ quantity: 1.5, baseQuantity: 1.5 })], tenders: [] }, context);
    expect(result.ok ? [] : result.problems).toContain("line 1 quantity must be a whole number of base units");
  });
});
