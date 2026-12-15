import { placeholders, quote } from "../storage/sqlNames.ts";
import type { SqlExecutor } from "../storage/types.ts";

interface ProvisionalRow {
  tableName: string;
  rowId: string;
}

export const markProvisional = (tx: SqlExecutor, row: ProvisionalRow, documentTable: string, documentId: string): Promise<unknown> =>
  tx.exec(`INSERT OR REPLACE INTO "_provisional" ("tableName", "rowId", "documentTable", "documentId") VALUES (?, ?, ?, ?)`, [
    row.tableName,
    row.rowId,
    documentTable,
    documentId,
  ]);

export const confirmPulled = (tx: SqlExecutor, tableName: string, ids: readonly string[]): Promise<unknown> =>
  ids.length
    ? tx.exec(`DELETE FROM "_provisional" WHERE "tableName" = ? AND "rowId" IN (${placeholders(ids.length)})`, [tableName, ...ids])
    : Promise.resolve();

export const markAccepted = (executor: SqlExecutor, documentTable: string, documentId: string): Promise<unknown> =>
  executor.exec(`UPDATE "_provisional" SET "accepted" = 1 WHERE "documentTable" = ? AND "documentId" = ?`, [documentTable, documentId]);

const discard = async (tx: SqlExecutor, condition: string, params: readonly unknown[]): Promise<string[]> => {
  const rows = await tx.exec<ProvisionalRow>(`SELECT "tableName", "rowId" FROM "_provisional" WHERE ${condition}`, params);
  for (const row of rows) await tx.exec(`DELETE FROM ${quote(row.tableName)} WHERE "id" = ?`, [row.rowId]);
  await tx.exec(`DELETE FROM "_provisional" WHERE ${condition}`, params);
  return [...new Set(rows.map((row) => row.tableName))];
};

export const discardDocument = (tx: SqlExecutor, documentTable: string, documentId: string): Promise<string[]> =>
  discard(tx, `"documentTable" = ? AND "documentId" = ?`, [documentTable, documentId]);

export const discardAccepted = (tx: SqlExecutor): Promise<string[]> => discard(tx, `"accepted" = 1`, []);
