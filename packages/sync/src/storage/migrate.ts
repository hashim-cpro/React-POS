import type { Manifest, Table } from "../manifest/index.ts";
import { addColumnSql, createIndexSql, createTableSql } from "./ddl.ts";
import { ENGINE_TABLES } from "./engineTables.ts";
import { placeholders, quote } from "./sqlNames.ts";
import type { SqlExecutor, SqlStorage } from "./types.ts";

const VERSION_KEY = "manifestVersion";

export interface MigrationResult {
  from: number;
  to: number;
  changedTables: string[];
}

const existingColumns = async (tx: SqlExecutor, table: Table): Promise<Set<string>> => {
  const info = await tx.exec<{ name: string }>(`PRAGMA table_info(${quote(table.name)})`);
  return new Set(info.map((column) => column.name));
};

const migrateTable = async (tx: SqlExecutor, table: Table): Promise<boolean> => {
  const before = await existingColumns(tx, table);
  if (before.size === 0) {
    await tx.exec(createTableSql(table));
    return true;
  }
  const missing = table.columns.filter((column) => !before.has(column.name));
  for (const column of missing) await tx.exec(addColumnSql(table, column));
  return missing.length > 0;
};

export const storedVersion = async (tx: SqlExecutor): Promise<number> => {
  const rows = await tx.exec<{ value: string }>(`SELECT "value" FROM "_meta" WHERE "key" = ?`, [VERSION_KEY]);
  return Number(rows[0]?.value ?? 0);
};

export const migrate = (storage: SqlStorage, manifest: Manifest): Promise<MigrationResult> =>
  storage.transaction(async (tx) => {
    for (const statement of ENGINE_TABLES) await tx.exec(statement);
    const from = await storedVersion(tx);
    if (from >= manifest.version) return { from, to: from, changedTables: [] };
    const changedTables: string[] = [];
    for (const table of manifest.tables) {
      if (await migrateTable(tx, table)) changedTables.push(table.name);
      for (const index of table.indexes) await tx.exec(createIndexSql(table, index));
    }
    if (from > 0 && changedTables.length) {
      await tx.exec(`DELETE FROM "_cursors" WHERE "tableName" IN (${placeholders(changedTables.length)})`, changedTables);
    }
    await tx.exec(`INSERT OR REPLACE INTO "_meta" ("key", "value") VALUES (?, ?)`, [VERSION_KEY, String(manifest.version)]);
    return { from, to: manifest.version, changedTables };
  });
