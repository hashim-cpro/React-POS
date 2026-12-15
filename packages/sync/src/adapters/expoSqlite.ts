import { createSqlStorage } from "../storage/createSqlStorage.ts";
import type { SqlRow, SqlStorage, SqlValue } from "../storage/types.ts";

export interface ExpoSqliteDatabase {
  getAllAsync<T>(source: string, params: SqlValue[]): Promise<T[]>;
  closeAsync(): Promise<void>;
}

export const expoSqlite = (db: ExpoSqliteDatabase): SqlStorage =>
  createSqlStorage(async () => ({
    run: (sql, params) => db.getAllAsync<SqlRow>(sql, [...params]),
    close: () => db.closeAsync(),
  }));
