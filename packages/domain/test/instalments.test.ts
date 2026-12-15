import { describe, expect, it } from "vitest";
import { instalmentSchedule, instalmentStatus, type SchedulePlan } from "../src/index.ts";

const plan = (overrides: Partial<SchedulePlan> = {}): SchedulePlan => ({
  id: "ip_1",
  totalAmount: 120_000,
  downPayment: 20_000,
  instalmentCount: 3,
  frequency: "monthly",
  firstDueDate: "2026-01-31",
  ...overrides,
});

describe("instalmentSchedule", () => {
  it("splits the financed amount with the remainder on the last due", () => {
    const dues = instalmentSchedule(plan());
    expect(dues.map((due) => due.amount)).toEqual([33_333, 33_333, 33_334]);
    expect(dues[0]).toEqual({ id: "d_ip_1_1", planId: "ip_1", sequence: 1, dueDate: "2026-01-31", amount: 33_333 });
  });

  it("keeps month-end dates without drifting", () => {
    expect(instalmentSchedule(plan({ instalmentCount: 4 })).map((due) => due.dueDate)).toEqual(["2026-01-31", "2026-02-28", "2026-03-31", "2026-04-30"]);
    expect(instalmentSchedule(plan({ firstDueDate: "2027-12-31", instalmentCount: 3 })).map((due) => due.dueDate)).toEqual(["2027-12-31", "2028-01-31", "2028-02-29"]);
  });

  it("supports weekly and fortnightly plans", () => {
    expect(instalmentSchedule(plan({ frequency: "weekly", firstDueDate: "2026-12-28" })).map((due) => due.dueDate)).toEqual(["2026-12-28", "2027-01-04", "2027-01-11"]);
    expect(instalmentSchedule(plan({ frequency: "fortnightly", firstDueDate: "2026-02-20" })).map((due) => due.dueDate)).toEqual(["2026-02-20", "2026-03-06", "2026-03-20"]);
  });

  it("handles a single instalment", () => {
    expect(instalmentSchedule(plan({ instalmentCount: 1 })).map((due) => due.amount)).toEqual([100_000]);
  });
});

describe("instalmentStatus", () => {
  const dues = instalmentSchedule(plan({ firstDueDate: "2026-01-15" }));
  const paid = (targetId: string, amount: number) => ({ targetTable: "instalment_dues" as const, targetId, amount });

  it("reports paid, remaining and overdue dues", () => {
    const status = instalmentStatus(dues, [paid("d_ip_1_1", 33_333), paid("d_ip_1_2", 10_000), { targetTable: "sales" as const, targetId: "d_ip_1_3", amount: 99 }], "2026-03-01");
    expect(status.dues.map((due) => [due.state, due.paid, due.remaining, due.daysOverdue])).toEqual([
      ["paid", 33_333, 0, 0],
      ["overdue", 10_000, 23_333, 14],
      ["upcoming", 0, 33_334, 0],
    ]);
    expect(status.paid).toBe(43_333);
    expect(status.remaining).toBe(56_667);
    expect(status.overdueAmount).toBe(23_333);
    expect(status.overdueCount).toBe(1);
    expect(status.nextDue?.sequence).toBe(2);
  });

  it("marks a due on its date as due today, not overdue", () => {
    expect(instalmentStatus(dues, [], "2026-01-15").dues[0]?.state).toBe("due_today");
  });

  it("has no next due once everything is paid", () => {
    const status = instalmentStatus(dues, dues.map((due) => paid(due.id, due.amount)), "2027-01-01");
    expect(status.nextDue).toBeNull();
    expect(status.remaining).toBe(0);
  });
});
