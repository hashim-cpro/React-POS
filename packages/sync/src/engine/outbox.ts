import type { SqlExecutor } from "../storage/types.ts";

export type OutboxKind = "upsert" | "create" | "document";

export interface OutboxEntry {
  seq: number;
  tableName: string;
  rowId: string;
  kind: OutboxKind;
  attempts: number;
}

export const enqueue = async (tx: SqlExecutor, entry: Omit<OutboxEntry, "seq" | "attempts">, now: string): Promise<void> => {
  if (entry.kind === "upsert") {
    const pending = await tx.exec(`SELECT 1 FROM "_outbox" WHERE "tableName" = ? AND "rowId" = ? AND "kind" = 'upsert'`, [entry.tableName, entry.rowId]);
    if (pending.length) return;
  }
  await tx.exec(`INSERT INTO "_outbox" ("tableName", "rowId", "kind", "createdAt") VALUES (?, ?, ?, ?)`, [entry.tableName, entry.rowId, entry.kind, now]);
};

export const nextEntry = async (executor: SqlExecutor): Promise<OutboxEntry | undefined> =>
  (await executor.exec<OutboxEntry>(`SELECT "seq", "tableName", "rowId", "kind", "attempts" FROM "_outbox" ORDER BY "seq" LIMIT 1`))[0];

export const dropEntry = (executor: SqlExecutor, seq: number): Promise<unknown> => executor.exec(`DELETE FROM "_outbox" WHERE "seq" = ?`, [seq]);

export const recordFailure = (executor: SqlExecutor, seq: number, message: string): Promise<unknown> =>
  executor.exec(`UPDATE "_outbox" SET "attempts" = "attempts" + 1, "lastError" = ? WHERE "seq" = ?`, [message, seq]);

export const pendingCount = async (executor: SqlExecutor): Promise<number> =>
  Number((await executor.exec<{ count: number }>(`SELECT COUNT(*) AS "count" FROM "_outbox"`))[0]?.count ?? 0);

export const pendingIds = async (executor: SqlExecutor, tableName: string): Promise<Set<string>> =>
  new Set((await executor.exec<{ rowId: string }>(`SELECT "rowId" FROM "_outbox" WHERE "tableName" = ?`, [tableName])).map((row) => row.rowId));
