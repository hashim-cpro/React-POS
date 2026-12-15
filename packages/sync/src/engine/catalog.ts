import type { Manifest, Row, Table } from "../manifest/index.ts";
import type { SqlRow } from "../storage/types.ts";

export interface Catalog {
  manifest: Manifest;
  table(name: string): Table;
  has(table: Table, column: string): boolean;
  children(table: Table): Table[];
  root(table: Table): Table;
  parentColumn(table: Table): string;
  decode(table: Table, row: SqlRow): Row;
  pick(table: Table, row: Row): Row;
}

const decodeValue = (type: string, value: unknown): Row[string] => {
  if (value === null || value === undefined) return null;
  if (type === "boolean") return Boolean(value);
  return value as Row[string];
};

export const createCatalog = (manifest: Manifest): Catalog => {
  const tables = new Map(manifest.tables.map((table) => [table.name, table]));
  const columnSets = new Map(manifest.tables.map((table) => [table.name, new Set(table.columns.map((column) => column.name))]));

  const table = (name: string): Table => {
    const found = tables.get(name);
    if (!found) throw new Error(`Unknown table ${name}`);
    return found;
  };

  const root = (current: Table): Table =>
    current.parent && current.scope.kind === "parent" ? root(table(current.parent.table)) : current;

  const parentColumn = (child: Table): string => {
    if (!child.parent) throw new Error(`${child.name} has no parent`);
    return child.parent.column;
  };

  return {
    manifest,
    table,
    root,
    parentColumn,
    has: (target, column) => columnSets.get(target.name)?.has(column) ?? false,
    children: (parent) => manifest.tables.filter((candidate) => candidate.parent?.table === parent.name),
    decode: (target, row) =>
      Object.fromEntries(target.columns.map((column) => [column.name, decodeValue(column.type, row[column.name])])),
    pick: (target, row) => {
      const unknown = Object.keys(row).filter((name) => !columnSets.get(target.name)?.has(name));
      if (unknown.length) throw new Error(`${target.name} has no column ${unknown.join(", ")}`);
      return Object.fromEntries(target.columns.filter((column) => column.name in row).map((column) => [column.name, row[column.name] ?? null]));
    },
  };
};
