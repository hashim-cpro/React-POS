import { describe, expect, it } from "vitest";
import { MoneyError, allocatePayment, outstanding, type OpenTarget } from "../src/index.ts";

const targets: OpenTarget[] = [
  { targetTable: "purchases", targetId: "p3", date: "2026-03-01", owed: 30_000 },
  { targetTable: "purchases", targetId: "p1", date: "2026-01-01", owed: 10_000 },
  { targetTable: "opening_balances", targetId: "ob", date: "2025-12-31", owed: 5_000 },
  { targetTable: "purchases", targetId: "p2", date: "2026-02-01", owed: 20_000 },
  { targetTable: "purchases", targetId: "paid", date: "2025-01-01", owed: 0 },
];

describe("allocatePayment", () => {
  it("pays the oldest documents first", () => {
    const plan = allocatePayment({ paymentId: "pay_1", amount: 25_000, targets });
    expect(plan.allocations.map((allocation) => [allocation.targetId, allocation.amount])).toEqual([
      ["ob", 5_000],
      ["p1", 10_000],
      ["p2", 10_000],
    ]);
    expect(plan.advance).toBe(0);
    expect(plan.allocations[0]).toEqual({ id: "a_pay_1_1", paymentId: "pay_1", targetTable: "opening_balances", targetId: "ob", amount: 5_000 });
  });

  it("orders by due date before document date", () => {
    const plan = allocatePayment({
      paymentId: "pay",
      amount: 100,
      targets: [
        { targetTable: "instalment_dues", targetId: "late", date: "2026-01-01", dueDate: "2026-06-01", owed: 100 },
        { targetTable: "instalment_dues", targetId: "soon", date: "2026-02-01", dueDate: "2026-03-01", owed: 100 },
      ],
    });
    expect(plan.allocations.map((allocation) => allocation.targetId)).toEqual(["soon"]);
  });

  it("reports the remainder as an advance", () => {
    const plan = allocatePayment({ paymentId: "pay_1", amount: 70_000, targets });
    expect(plan.allocations.reduce((total, allocation) => total + allocation.amount, 0)).toBe(65_000);
    expect(plan.advance).toBe(5_000);
  });

  it("applies only to chosen targets, oldest first", () => {
    const plan = allocatePayment({
      paymentId: "pay_1",
      amount: 35_000,
      targets,
      chosen: [
        { targetTable: "purchases", targetId: "p3" },
        { targetTable: "purchases", targetId: "p2" },
      ],
    });
    expect(plan.allocations.map((allocation) => [allocation.targetId, allocation.amount])).toEqual([
      ["p2", 20_000],
      ["p3", 15_000],
    ]);
  });

  it("holds everything as an advance with no open targets", () => {
    expect(allocatePayment({ paymentId: "pay_1", amount: 500, targets: [] })).toEqual({ allocations: [], advance: 500 });
  });

  it("rejects fractional amounts", () => {
    expect(() => allocatePayment({ paymentId: "pay_1", amount: 10.5, targets })).toThrow(MoneyError);
  });
});

describe("outstanding", () => {
  it("subtracts allocations to the same target only", () => {
    const allocations = [
      { targetTable: "sales" as const, targetId: "s1", amount: 300 },
      { targetTable: "sales" as const, targetId: "s1", amount: 200 },
      { targetTable: "sales" as const, targetId: "s2", amount: 999 },
      { targetTable: "sale_returns" as const, targetId: "s1", amount: 999 },
    ];
    expect(outstanding({ targetTable: "sales", targetId: "s1", amount: 1_000 }, allocations)).toBe(500);
    expect(outstanding({ targetTable: "sales", targetId: "s3", amount: 1_000 }, allocations)).toBe(1_000);
  });
});
