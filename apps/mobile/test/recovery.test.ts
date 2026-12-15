import { describe, expect, it } from "vitest";
import { recoveryList, totalBuckets } from "../src/lib/recovery.ts";
import { openDocument, party, unpaid } from "./fixtures.ts";

const AS_OF = "2026-09-01";

describe("recovery list", () => {
  it("orders parties by their most overdue bill and buckets what they owe", () => {
    const late = unpaid([openDocument({ targetId: "s1", date: "2026-05-01", amount: 40_000 }), openDocument({ targetId: "s2", date: "2026-08-20", amount: 10_000 })], AS_OF);
    const recent = unpaid([openDocument({ targetId: "s3", partyId: "p2", date: "2026-08-01", amount: 90_000 })], AS_OF);
    const list = recoveryList(
      [
        { party: party({ id: "p2", name: "Recent" }), balance: 90_000, documents: recent },
        { party: party({ id: "p1", name: "Late" }), balance: 50_000, documents: late },
        { party: party({ id: "p3", name: "Supplier" }), balance: -10_000, documents: [] },
      ],
      AS_OF,
    );
    expect(list.map((entry) => [entry.party.name, entry.oldestOverdueDays, entry.overdue])).toEqual([
      ["Late", 123, 50_000],
      ["Recent", 31, 90_000],
    ]);
    expect(list[0]?.buckets).toEqual({ notDue: 0, days0To30: 10_000, days31To60: 0, days61To90: 0, over90: 40_000 });
    expect(totalBuckets(list).days31To60).toBe(90_000);
  });

  it("flags nothing before long credit terms run out", () => {
    const onTerms = unpaid([openDocument({ date: "2026-04-01", amount: 70_000 })], AS_OF, 180);
    const [entry] = recoveryList([{ party: party(), balance: 70_000, documents: onTerms }], AS_OF);
    expect(entry).toMatchObject({ oldestOverdueDays: 0, overdue: 0, buckets: { notDue: 70_000 } });
  });

  it("leaves out bills we owe when ageing what a party owes us", () => {
    const mixed = unpaid([openDocument({ targetTable: "purchases", targetId: "b1", amount: 20_000 }), openDocument({ targetId: "s1", amount: 60_000 })], AS_OF);
    const [entry] = recoveryList([{ party: party(), balance: 40_000, documents: mixed }], AS_OF);
    expect(entry?.buckets.over90).toBe(60_000);
  });
});
