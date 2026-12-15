import { describe, expect, it } from "vitest";
import { EARLIEST_DATE, formatPeriod, lastSettledDate, periodFor } from "../src/lib/period.ts";

const TODAY = "2026-09-01";

describe("statement period", () => {
  it("starts the day after the balance last came back to zero", () => {
    const entries = [
      { date: "2026-01-05", runningBalance: -200_000 },
      { date: "2026-02-01", runningBalance: 0 },
      { date: "2026-03-01", runningBalance: -150_000 },
      { date: "2026-06-15", runningBalance: -300_000 },
    ];
    expect(periodFor("settled", entries, TODAY)).toEqual({ from: "2026-03-01", to: TODAY });
  });

  it("ignores a zero balance in the middle of a day", () => {
    const entries = [
      { date: "2026-02-01", runningBalance: -100 },
      { date: "2026-02-01", runningBalance: 0 },
      { date: "2026-02-01", runningBalance: -300 },
    ];
    expect(lastSettledDate(entries)).toBeNull();
  });

  it("falls back to six months when never settled or settled now", () => {
    expect(periodFor("settled", [{ date: "2025-01-01", runningBalance: -5 }], TODAY).from).toBe("2026-03-01");
    expect(periodFor("settled", [{ date: "2026-01-01", runningBalance: -5 }, { date: "2026-02-01", runningBalance: 0 }], TODAY).from).toBe("2026-03-01");
  });

  it("offers fixed presets", () => {
    expect(periodFor("sixMonths", [], TODAY).from).toBe("2026-03-01");
    expect(periodFor("year", [], TODAY).from).toBe("2026-01-01");
    expect(periodFor("all", [], TODAY).from).toBe(EARLIEST_DATE);
  });

  it("describes a period in words", () => {
    expect(formatPeriod({ from: "2026-03-01", to: TODAY })).toBe("1 Mar 2026 to 1 Sep 2026");
    expect(formatPeriod({ from: EARLIEST_DATE, to: TODAY })).toBe("Up to 1 Sep 2026");
  });
});
