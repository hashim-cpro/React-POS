import type { SqlExecutor } from "../storage/types.ts";

export const readCursor = async (executor: SqlExecutor, tableName: string): Promise<string | null> =>
  (await executor.exec<{ cursor: string | null }>(`SELECT "cursor" FROM "_cursors" WHERE "tableName" = ?`, [tableName]))[0]?.cursor ?? null;

export const saveCursor = (executor: SqlExecutor, tableName: string, cursor: string | null, now: string): Promise<unknown> =>
  executor.exec(`INSERT OR REPLACE INTO "_cursors" ("tableName", "cursor", "syncedAt") VALUES (?, ?, ?)`, [tableName, cursor, now]);
