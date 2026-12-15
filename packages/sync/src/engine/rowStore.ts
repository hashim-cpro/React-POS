import type { Row, Table } from "../manifest/index.ts";
import { placeholders, quote } from "../storage/sqlNames.ts";
import type { SqlExecutor } from "../storage/types.ts";
import type { Catalog } from "./catalog.ts";

export type Where = Record<string, string | number | boolean | null>;

export interface RowsOptions {
  where?: Where;
  orderBy?: readonly (readonly [string, "asc" | "desc"])[];
  limit?: number;
  includeDeleted?: boolean;
}

export const createRowStore = (catalog: Catalog) => {
  const column = (table: Table, name: string): string => {
    if (!catalog.has(table, name)) throw new Error(`${table.name} has no column ${name}`);
    return quote(name);
  };

  const select = async (executor: SqlExecutor, table: Table, options: RowsOptions = {}): Promise<Row[]> => {
    const entries = Object.entries(options.where ?? {});
    const conditions = entries.map(([name, value]) => `${column(table, name)} ${value === null ? "IS NULL" : "= ?"}`);
    if (!options.includeDeleted && catalog.has(table, "deletedAt")) conditions.push(`"deletedAt" IS NULL`);
    const params = entries.flatMap(([, value]) => (value === null ? [] : [value]));
    const order = (options.orderBy ?? []).map(([name, direction]) => `${column(table, name)} ${direction === "desc" ? "DESC" : "ASC"}`);
    const sql = [
      `SELECT * FROM ${quote(table.name)}`,
      conditions.length ? `WHERE ${conditions.join(" AND ")}` : "",
      order.length ? `ORDER BY ${order.join(", ")}` : "",
      options.limit === undefined ? "" : `LIMIT ${Math.max(0, Math.floor(options.limit))}`,
    ].join(" ");
    const rows = await executor.exec(sql, params);
    return rows.map((row) => catalog.decode(table, row));
  };

  const read = async (executor: SqlExecutor, table: Table, id: string): Promise<Row | undefined> => {
    const rows = await executor.exec(`SELECT * FROM ${quote(table.name)} WHERE "id" = ?`, [id]);
    return rows[0] ? catalog.decode(table, rows[0]) : undefined;
  };

  const put = (verb: "INSERT" | "INSERT OR REPLACE") => async (executor: SqlExecutor, table: Table, row: Row): Promise<void> => {
    const picked = catalog.pick(table, row);
    const names = Object.keys(picked);
    await executor.exec(
      `${verb} INTO ${quote(table.name)} (${names.map(quote).join(", ")}) VALUES (${placeholders(names.length)})`,
      Object.values(picked),
    );
  };

  const remove = (executor: SqlExecutor, table: Table, ids: readonly string[]): Promise<unknown> =>
    ids.length ? executor.exec(`DELETE FROM ${quote(table.name)} WHERE "id" IN (${placeholders(ids.length)})`, ids) : Promise.resolve();

  return { select, read, write: put("INSERT OR REPLACE"), insert: put("INSERT"), remove };
};

export type RowStore = ReturnType<typeof createRowStore>;
