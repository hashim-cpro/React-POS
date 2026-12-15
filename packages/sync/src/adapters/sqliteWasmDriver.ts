import type { Database } from "@sqlite.org/sqlite-wasm";
import type { SqlDriver, SqlRow, SqlValue } from "../storage/types.ts";

export const runOnDatabase = (db: Database, sql: string, params: readonly SqlValue[]): SqlRow[] =>
  db.selectObjects(sql, params.length ? params : undefined);

export const databaseDriver = (db: Database): SqlDriver => ({
  run: async (sql, params) => runOnDatabase(db, sql, params),
  close: async () => {
    db.close();
  },
});
