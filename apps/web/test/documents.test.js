import { describe, expect, it } from "vitest";
import { validateDocument, SYSTEM_ACCOUNTS } from "@orderup/domain";
import { buildReturnDocument, buildSaleDocument } from "../src/data/sales/documents";

const context = {
  accounts: Object.fromEntries(SYSTEM_ACCOUNTS.map((key) => [key, `acc_${key}`])),
  paymentMethodAccounts: { "method-cash": "acc_cash", "method-card": "acc_bank", "method-return-credit": "acc_cash" },
  expenseCategoryAccounts: {},
};

const line = { id: "item1", name: "Brake pad", quantity: 2, unitPrice: 1250.5, discountAmount: 1, purchaseRate: 900 };
const summary = { lines: [line], billDiscount: 10, partyDiscount: 0 };
const cart = { billType: "retail", termsDays: 30, credit: null };

describe("sale documents built from the cart", () => {
  it("make a valid fully paid walk-in sale", () => {
    const document = buildSaleDocument({ id: "s1", number: "S-T1-00001", date: "2026-12-15", cart, summary, customer: null, payments: [{ method: "cash", amount: 5000 }], costs: new Map() });
    expect(document.header.total).toBe(250100 - 100 - 1000);
    expect(document.header.paidAmount).toBe(document.header.total);
    expect(validateDocument(document, context)).toEqual({ ok: true });
  });

  it("put the unpaid rest on the customer's account with a due date", () => {
    const customer = { id: "p1", name: "Ali", balance: 0, creditLimit: 1000 };
    const document = buildSaleDocument({ id: "s2", number: "S-T1-00002", date: "2026-12-15", cart, summary, customer, payments: [{ method: "cash", amount: 500 }, { method: "credit", amount: 1990 }], costs: new Map() });
    expect(document.header.paidAmount).toBe(50000);
    expect(document.header.dueDate).toBe("2027-01-14");
    expect(document.header.overCreditLimit).toBe(true);
    expect(validateDocument(document, context)).toEqual({ ok: true });
  });

  it("count a return credit as a tender", () => {
    const document = buildSaleDocument({ id: "s3", number: "S-T1-00003", date: "2026-12-15", cart: { ...cart, credit: { amount: 100, number: "SR-T1-00001" } }, summary, customer: null, payments: [{ method: "card", amount: 2390 }], costs: new Map() });
    expect(document.tenders.map((tender) => [tender.methodId, tender.amount])).toEqual([["method-return-credit", 10000], ["method-card", 239000]]);
    expect(validateDocument(document, context)).toEqual({ ok: true });
  });
});

describe("return documents", () => {
  it("refund a walk-in in cash", () => {
    const document = buildReturnDocument({ id: "r1", number: "SR-T1-00001", date: "2026-12-15", sale: { id: "s1", partyId: null }, lines: [{ ...line, quantity: -1, lineTotal: -1249.5, discountAmount: 0 }], method: "cash", costs: new Map() });
    expect(document.header.refundAmount).toBe(document.header.total);
    expect(validateDocument(document, context)).toEqual({ ok: true });
  });
});
