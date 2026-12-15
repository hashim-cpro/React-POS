import type { Column, ColumnType, Index, Table } from "../manifest/index.ts";
import { toSqlValue } from "./bind.ts";
import { quote } from "./sqlNames.ts";

const SQL_TYPES: Record<ColumnType, "INTEGER" | "TEXT"> = {
  text: "TEXT",
  integer: "INTEGER",
  money: "INTEGER",
  quantity: "INTEGER",
  boolean: "INTEGER",
  date: "TEXT",
  datetime: "TEXT",
  enum: "TEXT",
  ref: "TEXT",
};

const literal = (value: string | number | boolean): string => {
  const sql = toSqlValue(value);
  return typeof sql === "string" ? `'${sql.replace(/'/g, "''")}'` : String(sql);
};

export const columnDefinition = (column: Column): string => {
  const base = `${quote(column.name)} ${SQL_TYPES[column.type]}`;
  if (column.name === "id") return `${base} PRIMARY KEY NOT NULL`;
  return column.defaultValue === undefined ? base : `${base} DEFAULT ${literal(column.defaultValue)}`;
};

export const createTableSql = (table: Table): string =>
  `CREATE TABLE IF NOT EXISTS ${quote(table.name)} (${table.columns.map(columnDefinition).join(", ")})`;

export const addColumnSql = (table: Table, column: Column): string =>
  `ALTER TABLE ${quote(table.name)} ADD COLUMN ${columnDefinition(column)}`;

export const indexName = (table: Table, index: Index): string => `${table.name}__${index.name}`;

export const createIndexSql = (table: Table, index: Index): string =>
  `CREATE ${index.unique ? "UNIQUE " : ""}INDEX IF NOT EXISTS ${quote(indexName(table, index))} ON ${quote(table.name)} (${index.columns.map(quote).join(", ")})`;
