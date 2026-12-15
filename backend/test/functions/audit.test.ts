import { describe, expect, it } from "vitest";
import { auditEntryFor } from "../../functions/audit/audit.ts";

describe("auditEntryFor", () => {
  it("records a row change from the event name", () => {
    expect(auditEntryFor("databases.orderup.tables.parties.rows.abc.update", { name: "Ali Traders", createdBy: "s1" }, "s1")).toEqual({
      tableName: "parties",
      rowId: "abc",
      action: "update",
      staffId: "s1",
      summary: "name: Ali Traders",
    });
  });

  it("skips server-written tables and unknown events", () => {
    expect(auditEntryFor("databases.orderup.tables.vouchers.rows.v1.create", {}, null)).toBeNull();
    expect(auditEntryFor("users.123.create", {}, null)).toBeNull();
    expect(auditEntryFor(undefined, {}, null)).toBeNull();
  });
});
