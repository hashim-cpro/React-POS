import type { OpenDocument, OpenTarget } from "@orderup/domain";
import type { Engine, Row } from "@orderup/sync";
import { amount, optionalText, placeholders, text } from "./rows.ts";

interface TargetSource {
  table: OpenTarget["targetTable"];
  owed: (row: Row) => number;
  party: boolean;
}

const SOURCES: readonly TargetSource[] = [
  { table: "sales", owed: (row) => amount(row.total) - amount(row.paidAmount), party: true },
  { table: "purchases", owed: (row) => amount(row.total) - amount(row.paidAmount), party: true },
  { table: "sale_returns", owed: (row) => amount(row.total) - amount(row.refundAmount), party: true },
  { table: "purchase_returns", owed: (row) => amount(row.total) - amount(row.refundAmount), party: true },
  { table: "opening_balances", owed: (row) => amount(row.amount), party: true },
  { table: "expenses", owed: (row) => (row.methodId ? 0 : amount(row.amount)), party: true },
];

const ACTIVE = "status = 'posted' AND deletedAt IS NULL AND id NOT IN (SELECT sourceId FROM reversals WHERE status != 'rejected')";

export const allocationsTo = async (engine: Engine, targetIds: readonly string[]): Promise<{ targetTable: OpenTarget["targetTable"]; targetId: string; amount: number }[]> => {
  if (!targetIds.length) return [];
  const rows = await engine.query(
    `SELECT a.targetTable, a.targetId, a.amount FROM payment_allocations a JOIN payments p ON p.id = a.paymentId
     WHERE p.status = 'posted' AND p.id NOT IN (SELECT sourceId FROM reversals WHERE status != 'rejected') AND a.targetId IN (${placeholders(targetIds)})`,
    targetIds,
  );
  return rows.map((row) => ({ targetTable: text(row.targetTable) as OpenTarget["targetTable"], targetId: text(row.targetId), amount: amount(row.amount) }));
};

export const openDocumentsOf = async (engine: Engine, partyId: string): Promise<OpenDocument[]> => {
  const groups = await Promise.all(
    SOURCES.map(async (source) => {
      const rows = await engine.query(`SELECT * FROM ${source.table} WHERE partyId = ? AND ${ACTIVE}`, [partyId]);
      return rows.map(
        (row): OpenDocument => ({
          targetTable: source.table,
          targetId: text(row.id),
          number: text(row.number),
          reference: optionalText(row.supplierBillNumber) ?? optionalText(row.reference),
          date: text(row.date),
          dueDate: optionalText(row.dueDate),
          amount: source.owed(row),
          partyId,
        }),
      );
    }),
  );
  return groups.flat().filter((document) => document.amount > 0);
};

export const openTargetsOf = async (engine: Engine, partyId: string): Promise<OpenTarget[]> => {
  const documents = await openDocumentsOf(engine, partyId);
  const allocations = await allocationsTo(engine, documents.map((document) => document.targetId));
  return documents.map((document) => ({
    targetTable: document.targetTable,
    targetId: document.targetId,
    date: document.date,
    dueDate: document.dueDate ?? null,
    partyId,
    owed: document.amount - allocations.filter((allocation) => allocation.targetId === document.targetId).reduce((total, allocation) => total + allocation.amount, 0),
  }));
};
