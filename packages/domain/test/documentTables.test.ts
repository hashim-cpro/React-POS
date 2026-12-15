import { describe, expect, it } from "vitest";
import { DOCUMENT_CHILD_TABLES, DOCUMENT_TYPES, postingContextFrom, toPostableDocument, toStoredDocument } from "../src/index.ts";

describe("document tables", () => {
  it("knows the child tables of every document type", () => {
    expect(Object.keys(DOCUMENT_CHILD_TABLES).sort()).toEqual([...DOCUMENT_TYPES].sort());
  });

  it("round-trips between stored rows and postable documents", () => {
    const stored = { table: "sales" as const, header: { id: "s1" }, children: { sale_lines: [{ id: "l1" }], sale_tenders: [] } };
    expect(toStoredDocument(toPostableDocument(stored))).toEqual(stored);
  });
});

describe("postingContextFrom", () => {
  it("maps system keys, payment methods and expense categories to accounts", () => {
    expect(
      postingContextFrom({
        accounts: [{ id: "a1", systemKey: "cash" }, { id: "a2", systemKey: null }],
        paymentMethods: [{ id: "m1", accountId: "a1" }],
        expenseCategories: [{ id: "c1", accountId: "a9" }],
        postedBy: "s1",
      }),
    ).toEqual({ accounts: { cash: "a1" }, paymentMethodAccounts: { m1: "a1" }, expenseCategoryAccounts: { c1: "a9" }, postedBy: "s1" });
  });
});
