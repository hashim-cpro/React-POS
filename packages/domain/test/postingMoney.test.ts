import { describe, expect, it } from "vitest";
import {
  InvariantError,
  postDocument,
  type Cheque,
  type ChequeEventDocument,
  type ExpenseDocument,
  type JournalEntryLine,
  type Payment,
} from "../src/index.ts";
import { context, entries, header } from "./fixtures.ts";

const payment = (overrides: Partial<Payment> = {}): Payment => ({ id: "pay_1", ...header, number: "PAY-T1-00001", direction: "received", partyId: "cust_1", methodId: "pm_cash", amount: 25_000, ...overrides });

describe("posting payments", () => {
  it("posts a payment received", () => {
    const result = postDocument({ table: "payments", header: payment({ reference: "slip 9" }), allocations: [] }, context);
    expect(result.voucher?.kind).toBe("payment_received");
    expect(entries(result.voucherLines)).toEqual([
      { account: "cash", debit: 25_000 },
      { account: "receivables", credit: 25_000, partyId: "cust_1" },
    ]);
    expect(result.voucherLines[0]?.reference).toBe("PAY-T1-00001 / slip 9");
    expect(result.stockMovements).toEqual([]);
  });

  it("posts a payment made", () => {
    const result = postDocument({ table: "payments", header: payment({ direction: "made", partyId: "supplier_1", methodId: "pm_bank" }), allocations: [] }, context);
    expect(result.voucher?.kind).toBe("payment_made");
    expect(entries(result.voucherLines)).toEqual([
      { account: "payables", debit: 25_000, partyId: "supplier_1" },
      { account: "bank", credit: 25_000 },
    ]);
  });

  it("debits cheques in hand for a cheque received", () => {
    const viaMethod = postDocument({ table: "payments", header: payment({ methodId: "pm_cheque" }), allocations: [] }, context);
    const viaCheque = postDocument({ table: "payments", header: payment({ methodId: "pm_bank", chequeId: "chq_1" }), allocations: [] }, context);
    expect(viaMethod.voucherLines[0]?.accountId).toBe("acc_cheques_in_hand");
    expect(viaCheque.voucherLines[0]?.accountId).toBe("acc_cheques_in_hand");
  });

  it("credits cheques issued for a cheque given to a supplier", () => {
    const result = postDocument({ table: "payments", header: payment({ direction: "made", methodId: "pm_cheque", chequeId: "chq_2" }), allocations: [] }, context);
    expect(result.voucherLines[1]?.accountId).toBe("acc_cheques_issued");
  });
});

const expense = (overrides: Partial<ExpenseDocument["header"]> = {}): ExpenseDocument => ({
  table: "expenses",
  header: { id: "exp_1", ...header, number: "E-T1-00001", categoryId: "cat_rent", amount: 50_000, taxAmount: 0, methodId: "pm_cash", ...overrides },
});

describe("posting expenses", () => {
  it("posts a paid expense", () => {
    expect(entries(postDocument(expense(), context).voucherLines)).toEqual([
      { account: "rent", debit: 50_000 },
      { account: "cash", credit: 50_000 },
    ]);
  });

  it("posts an expense on credit to the party with its due date", () => {
    const result = postDocument(expense({ methodId: null, partyId: "landlord", dueDate: "2026-03-10" }), context);
    expect(entries(result.voucherLines)[1]).toEqual({ account: "payables", credit: 50_000, partyId: "landlord" });
    expect(result.voucherLines[1]?.dueDate).toBe("2026-03-10");
  });

  it("splits out input tax", () => {
    expect(entries(postDocument(expense({ taxAmount: 7_265 }), context).voucherLines)).toEqual([
      { account: "rent", debit: 42_735 },
      { account: "sales_tax_payable", debit: 7_265 },
      { account: "cash", credit: 50_000 },
    ]);
  });
});

describe("posting opening balances", () => {
  it("posts a receivable opening balance", () => {
    const result = postDocument({ table: "opening_balances", header: { id: "ob_1", ...header, partyId: "cust_1", side: "receivable", amount: 9_000, dueDate: "2026-03-05" } }, context);
    expect(result.voucher?.kind).toBe("opening_balance");
    expect(entries(result.voucherLines)).toEqual([
      { account: "receivables", debit: 9_000, partyId: "cust_1" },
      { account: "opening_balances", credit: 9_000 },
    ]);
    expect(result.voucherLines[0]?.dueDate).toBe("2026-03-05");
  });

  it("posts a payable opening balance the other way", () => {
    const result = postDocument({ table: "opening_balances", header: { id: "ob_2", ...header, partyId: "supplier_1", side: "payable", amount: 9_000 } }, context);
    expect(entries(result.voucherLines)).toEqual([
      { account: "payables", credit: 9_000, partyId: "supplier_1" },
      { account: "opening_balances", debit: 9_000 },
    ]);
  });
});

const journalLine = (overrides: Partial<JournalEntryLine>): JournalEntryLine => ({ id: "jl", entryId: "je_1", accountId: "acc_bad_debts", debit: 0, credit: 0, ...overrides });

describe("posting journal entries", () => {
  it("posts a write-off", () => {
    const result = postDocument(
      {
        table: "journal_entries",
        header: { id: "je_1", ...header, kind: "write_off" },
        lines: [journalLine({ debit: 4_000 }), journalLine({ id: "jl2", accountId: "acc_receivables", partyId: "cust_1", credit: 4_000 })],
      },
      context,
    );
    expect(result.voucher?.kind).toBe("journal");
    expect(entries(result.voucherLines)).toEqual([
      { account: "bad_debts", debit: 4_000 },
      { account: "receivables", credit: 4_000, partyId: "cust_1" },
    ]);
  });

  it("refuses unbalanced lines", () => {
    expect(() =>
      postDocument({ table: "journal_entries", header: { id: "je_1", ...header, kind: "general" }, lines: [journalLine({ debit: 4_000 }), journalLine({ id: "jl2", credit: 3_000 })] }, context),
    ).toThrow(InvariantError);
  });
});

const cheque = (overrides: Partial<Cheque> = {}): Cheque => ({
  id: "chq_1",
  direction: "received",
  partyId: "cust_1",
  bankName: "HBL",
  chequeNumber: "000123",
  chequeDate: "2026-03-20",
  amount: 75_000,
  status: "deposited",
  ...overrides,
});

const chequeEvent = (event: ChequeEventDocument["header"]["event"], chequeOverrides: Partial<Cheque> = {}, chargeAmount = 0, accountId?: string): ChequeEventDocument => ({
  table: "cheque_events",
  header: { id: "ce_1", ...header, number: "CHQ-T1-00001", chequeId: "chq_1", event, chargeAmount, ...(accountId ? { accountId } : {}) },
  cheque: cheque(chequeOverrides),
});

describe("posting cheque events", () => {
  it("posts nothing when a cheque is deposited", () => {
    expect(postDocument(chequeEvent("deposited", { status: "in_hand" }), context)).toEqual({ voucher: null, voucherLines: [], stockMovements: [] });
  });

  it("moves a cleared cheque to the bank", () => {
    const result = postDocument(chequeEvent("cleared"), context);
    expect(result.voucher?.kind).toBe("cheque");
    expect(entries(result.voucherLines)).toEqual([
      { account: "bank", debit: 75_000 },
      { account: "cheques_in_hand", credit: 75_000 },
    ]);
    expect(result.voucherLines[0]?.reference).toBe("CHQ-T1-00001 / cheque 000123");
  });

  it("clears into the chosen or deposit account", () => {
    expect(postDocument(chequeEvent("cleared", {}, 0, "acc_meezan"), context).voucherLines[0]?.accountId).toBe("acc_meezan");
    expect(postDocument(chequeEvent("cleared", { depositAccountId: "acc_ubl" }), context).voucherLines[0]?.accountId).toBe("acc_ubl");
  });

  it("puts a bounced cheque back on the customer's khata with an optional bank charge", () => {
    const result = postDocument(chequeEvent("bounced", {}, 500), context);
    expect(entries(result.voucherLines)).toEqual([
      { account: "receivables", debit: 75_000, partyId: "cust_1" },
      { account: "cheques_in_hand", credit: 75_000 },
      { account: "bank_charges", debit: 500 },
      { account: "bank", credit: 500 },
    ]);
  });

  it("treats a returned cheque like a bounced one without charges", () => {
    expect(entries(postDocument(chequeEvent("returned", { status: "in_hand" }), context).voucherLines)[0]).toEqual({ account: "receivables", debit: 75_000, partyId: "cust_1" });
  });

  it("clears an issued cheque from the bank", () => {
    expect(entries(postDocument(chequeEvent("cleared", { direction: "issued", partyId: "supplier_1" }), context).voucherLines)).toEqual([
      { account: "cheques_issued", debit: 75_000 },
      { account: "bank", credit: 75_000 },
    ]);
  });

  it("puts a bounced issued cheque back on the supplier's khata", () => {
    expect(entries(postDocument(chequeEvent("bounced", { direction: "issued", partyId: "supplier_1" }), context).voucherLines)).toEqual([
      { account: "cheques_issued", debit: 75_000 },
      { account: "payables", credit: 75_000, partyId: "supplier_1" },
    ]);
  });
});

describe("posting instalment plans", () => {
  const plan = { id: "ip_1", ...header, number: "IP-T1-00001", partyId: "cust_1", saleId: "sale_1", cashPrice: 100_000, markupAmount: 20_000, downPayment: 30_000, totalAmount: 120_000, instalmentCount: 3, frequency: "monthly" as const, firstDueDate: "2026-04-01" };

  it("recognises markup income at the sale", () => {
    const result = postDocument({ table: "instalment_plans", header: plan, dues: [] }, context);
    expect(result.voucher?.kind).toBe("instalment");
    expect(entries(result.voucherLines)).toEqual([
      { account: "receivables", debit: 20_000, partyId: "cust_1" },
      { account: "markup_income", credit: 20_000 },
    ]);
  });

  it("posts nothing without markup", () => {
    expect(postDocument({ table: "instalment_plans", header: { ...plan, markupAmount: 0, totalAmount: 100_000 }, dues: [] }, context).voucher).toBeNull();
  });
});

describe("posting cash", () => {
  const count = (expectedAmount: number, countedAmount: number) => ({
    table: "cash_counts" as const,
    header: { id: "cc_1", ...header, sessionId: "sess_1", expectedAmount, countedAmount, differenceAmount: countedAmount - expectedAmount },
  });

  it("books a shortage to cash short and over", () => {
    expect(entries(postDocument(count(100_000, 99_000), context).voucherLines)).toEqual([
      { account: "cash", credit: 1_000 },
      { account: "cash_short_over", debit: 1_000 },
    ]);
  });

  it("books a surplus to cash", () => {
    expect(entries(postDocument(count(100_000, 100_500), context).voucherLines)).toEqual([
      { account: "cash", debit: 500 },
      { account: "cash_short_over", credit: 500 },
    ]);
  });

  it("posts nothing when the drawer matches", () => {
    expect(postDocument(count(100_000, 100_000), context).voucher).toBeNull();
  });

  it("moves cash in and out against another account", () => {
    const movement = (direction: "in" | "out") => ({
      table: "cash_movements" as const,
      header: { id: "cm_1", ...header, direction, amount: 2_000, accountId: "acc_owner_capital" },
    });
    expect(entries(postDocument(movement("in"), context).voucherLines)).toEqual([
      { account: "cash", debit: 2_000 },
      { account: "owner_capital", credit: 2_000 },
    ]);
    expect(entries(postDocument(movement("out"), context).voucherLines)).toEqual([
      { account: "cash", credit: 2_000 },
      { account: "owner_capital", debit: 2_000 },
    ]);
  });
});
