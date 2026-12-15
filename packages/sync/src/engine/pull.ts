import type { Row, Table } from "../manifest/index.ts";
import { quote } from "../storage/sqlNames.ts";
import type { SqlExecutor } from "../storage/types.ts";
import type { EngineContext } from "./context.ts";
import { readCursor, saveCursor } from "./cursors.ts";
import { pendingIds } from "./outbox.ts";
import { confirmPulled } from "./provisional.ts";
import { recentCutoff, scopeFilters } from "./scope.ts";

const ID_CHUNK = 100;

const chunks = <T>(items: readonly T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, position) => items.slice(position * size, (position + 1) * size));

const ids = (rows: readonly Row[]): string[] => rows.map((row) => String(row.id));

export const createPull = (context: EngineContext) => {
  const { catalog, rows, storage, remote } = context;

  const parentScoped = (table: Table): Table[] => catalog.children(table).filter((child) => child.scope.kind === "parent");

  const normalize = (table: Table, row: Row): Row =>
    Object.fromEntries(table.columns.map((column) => [column.name, row[column.name] ?? (column.name in row ? null : (column.defaultValue ?? null))]));

  const apply = async (table: Table, incoming: readonly Row[]): Promise<void> => {
    if (!incoming.length) return;
    const owner = table.parent && table.scope.kind === "parent" ? table.parent : undefined;
    await storage.transaction(async (tx) => {
      const pending = await pendingIds(tx, owner ? owner.table : table.name);
      const key = owner ? owner.column : "id";
      for (const row of incoming) {
        if (!pending.has(String(row[key]))) await rows.write(tx, table, normalize(table, row));
      }
      await confirmPulled(tx, table.name, ids(incoming));
    });
    context.notify([table.name]);
  };

  const pullChildren = async (table: Table, parentIds: readonly string[]): Promise<void> => {
    for (const child of parentScoped(table)) {
      for (const group of chunks(parentIds, ID_CHUNK)) {
        const found = await remote.pullChildren({ table: child.name, column: catalog.parentColumn(child), parentIds: group });
        await apply(child, found);
        await pullChildren(child, ids(found));
      }
    }
  };

  const deleted = async (tx: SqlExecutor, sql: string, params: readonly unknown[] = []): Promise<boolean> => {
    await tx.exec(sql, params);
    const [result] = await tx.exec<{ count: number }>(`SELECT changes() AS "count"`);
    return Number(result?.count ?? 0) > 0;
  };

  const pruneOrphans = async (tx: SqlExecutor, table: Table): Promise<string[]> => {
    const pruned: string[] = [];
    for (const child of parentScoped(table)) {
      const column = quote(catalog.parentColumn(child));
      if (await deleted(tx, `DELETE FROM ${quote(child.name)} WHERE ${column} NOT IN (SELECT "id" FROM ${quote(table.name)})`)) {
        pruned.push(child.name, ...(await pruneOrphans(tx, child)));
      }
    }
    return pruned;
  };

  const prune = async (table: Table): Promise<void> => {
    const { scope } = table;
    if (scope.kind !== "recent" && scope.kind !== "open") return;
    const condition = scope.kind === "recent" ? `${quote(scope.column)} < ?` : `${quote(scope.column)} IS NOT NULL`;
    const params = scope.kind === "recent" ? [recentCutoff(table, scope.column, scope.days, context.now())] : [];
    const pruned = await storage.transaction(async (tx) => {
      const removed = await deleted(
        tx,
        `DELETE FROM ${quote(table.name)} WHERE ${condition} AND "id" NOT IN (SELECT "rowId" FROM "_outbox" WHERE "tableName" = ?)`,
        [...params, table.name],
      );
      return removed ? [table.name, ...(await pruneOrphans(tx, table))] : [];
    });
    context.notify(pruned);
  };

  const pullTable = async (table: Table): Promise<void> => {
    let cursor = await readCursor(storage, table.name);
    const filters = cursor === null ? scopeFilters(table, context.now()) : [];
    for (;;) {
      const page = await remote.pull({ table: table.name, cursor, filters, limit: context.pageSize });
      await apply(table, page.rows);
      await pullChildren(table, ids(page.rows));
      cursor = page.cursor ?? cursor;
      await saveCursor(storage, table.name, cursor, context.now());
      if (page.rows.length < context.pageSize) break;
    }
    await prune(table);
  };

  const roots = (names?: readonly string[]): Table[] => {
    const all = catalog.manifest.tables.filter((table) => table.scope.kind !== "parent");
    if (!names) return all;
    const wanted = new Set(names.map((name) => catalog.root(catalog.table(name)).name));
    return all.filter((table) => wanted.has(table.name));
  };

  return async (names?: readonly string[]): Promise<boolean> => {
    const tables = roots(names);
    for (const table of tables) await pullTable(table);
    return tables.length > 0;
  };
};
