import { describe, expect, it } from "vitest";
import type { Statement } from "@orderup/domain";
import { statementText } from "../src/lib/statementText.ts";
import { openDocument, unpaid } from "./fixtures.ts";

const statement: Statement = {
  partyId: "p1",
  from: "2026-03-01",
  to: "2026-09-01",
  openingBalance: 0,
  entries: [
    { lineId: "l1", voucherId: "v1", date: "2026-03-01", reference: "P-T1-00001 KB-4471", debit: 0, credit: 200_000, runningBalance: -200_000, voucherKind: "purchase" },
    { lineId: "l2", voucherId: "v2", date: "2026-09-01", debit: 150_000, credit: 0, runningBalance: -50_000, voucherKind: "payment_made" },
  ],
  totalDebit: 150_000,
  totalCredit: 200_000,
  closingBalance: -50_000,
};

describe("statement text", () => {
  it("lists every entry with its running balance and the unpaid bills", () => {
    const bills = unpaid([openDocument({ targetTable: "purchases", number: "P-T1-00001", reference: "KB-4471", date: "2026-03-01", amount: 200_000 })], "2026-09-01", 180);
    expect(statementText({ partyName: "Karachi Bearings", statement, unpaid: bills.map((bill) => ({ ...bill, paid: 150_000, remaining: 50_000 })) })).toBe(
      [
        "Statement for Karachi Bearings",
        "1 Mar 2026 to 1 Sep 2026",
        "Amounts in Rs. Dr is due from you, Cr is due to you.",
        "",
        "Opening balance  0.00",
        "1 Mar 2026  Bill P-T1-00001 KB-4471  Cr 2,000.00  = 2,000.00 Cr",
        "1 Sep 2026  Payment made  Dr 1,500.00  = 500.00 Cr",
        "Closing balance  500.00 Cr",
        "Balance due to you: Rs 500.00",
        "",
        "Unpaid bills",
        "Bill KB-4471 (P-T1-00001)  1 Mar 2026  remaining 500.00, due 28 Aug 2026",
      ].join("\n"),
    );
  });

  it("omits the unpaid section when everything is paid", () => {
    expect(statementText({ partyName: "A", statement: { ...statement, entries: [], closingBalance: 0 }, unpaid: [] })).not.toContain("Unpaid bills");
  });
});
