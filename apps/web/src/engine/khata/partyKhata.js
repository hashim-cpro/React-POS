import { partyStatement, unpaidDocumentsOf } from "@orderup/books";
import { toRupees } from "../money";

export const KHATA_TABLES = ["voucher_lines", "vouchers", "payments", "payment_allocations", "sales", "sale_returns", "purchases", "purchase_returns", "reversals", "parties", "statement_checks"];

const SOURCE_LABELS = {
  sales: "Sale",
  sale_returns: "Sale return",
  purchases: "Purchase",
  purchase_returns: "Purchase return",
  payments: "Payment",
  reversals: "Reversal",
  instalment_plans: "Instalment plan",
  cheques: "Cheque",
  write_offs: "Write-off",
};

const toEntry = (entry) => ({
  id: entry.lineId,
  date: entry.date,
  kind: SOURCE_LABELS[entry.sourceTable] ?? "Entry",
  reference: entry.reference ?? "",
  debit: toRupees(entry.debit),
  credit: toRupees(entry.credit),
  balance: toRupees(entry.runningBalance),
});

const toUnpaid = (document) => ({
  id: document.targetId,
  table: document.targetTable,
  number: document.number,
  reference: document.reference ?? "",
  date: document.date,
  dueOn: document.dueOn,
  overdueDays: document.overdueDays,
  amount: toRupees(document.amount),
  paid: toRupees(document.paid),
  remaining: toRupees(document.remaining),
});

const lastCheckOf = async (engine, partyId) => {
  const [check] = await engine.rows("statement_checks", { where: { partyId }, orderBy: [["createdAt", "desc"]], limit: 1 });
  return check ? { date: check.periodTo, claimed: toRupees(check.claimedBalance), difference: toRupees(check.differenceAmount) } : null;
};

export const readPartyKhata = async (engine, partyId, from, to) => {
  const [statement, unpaid, lastCheck] = await Promise.all([partyStatement(engine, partyId, from, to), unpaidDocumentsOf(engine, partyId, to), lastCheckOf(engine, partyId)]);
  return {
    opening: toRupees(statement.openingBalance),
    closing: toRupees(statement.closingBalance),
    totalDebit: toRupees(statement.totalDebit),
    totalCredit: toRupees(statement.totalCredit),
    entries: statement.entries.map(toEntry),
    unpaid: unpaid.map(toUnpaid),
    lastCheck,
  };
};
