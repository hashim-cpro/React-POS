import type { Manifest, Table } from "@orderup/sync";
import { ROW_ID_COLUMN } from "./columns.ts";
import type { SeedRow } from "../seed/index.ts";

const APPWRITE_ID = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/;

const rowProblems = (row: SeedRow, table: Table, seededIds: ReadonlyMap<string, ReadonlySet<string>>): string[] => {
  const where = `${row.table}/${row.id}`;
  const columns = new Map(table.columns.map((column) => [column.name, column]));
  return [
    ...(APPWRITE_ID.test(row.id) ? [] : [`${where}: ids are up to 36 letters, digits, dots, dashes or underscores`]),
    ...Object.keys(row.values)
      .filter((name) => name === ROW_ID_COLUMN || !columns.has(name))
      .map((name) => `${where}: unknown column ${name}`),
    ...table.columns
      .filter((column) => column.name !== ROW_ID_COLUMN && column.required && column.defaultValue === undefined)
      .filter((column) => row.values[column.name] === undefined || row.values[column.name] === null)
      .map((column) => `${where}: missing required column ${column.name}`),
    ...Object.entries(row.values).flatMap(([name, value]) => {
      const column = columns.get(name);
      if (!column || value === null) return [];
      if (column.type === "enum" && !column.values?.includes(String(value))) return [`${where}: ${name} must be one of ${column.values?.join(", ")}`];
      if (["money", "quantity", "integer"].includes(column.type) && !Number.isSafeInteger(value)) return [`${where}: ${name} must be an integer`];
      if (column.type === "boolean" && typeof value !== "boolean") return [`${where}: ${name} must be a boolean`];
      if (column.type === "ref" && column.references && seededIds.has(column.references) && !seededIds.get(column.references)?.has(String(value))) {
        return [`${where}: ${name} points to ${column.references}/${value}, which is not seeded`];
      }
      if (["text", "ref"].includes(column.type) && String(value).length > (column.size ?? 0)) return [`${where}: ${name} is longer than ${column.size}`];
      return [];
    }),
  ];
};

export const seedProblems = (manifest: Manifest, rows: readonly SeedRow[]): string[] => {
  const tables = new Map(manifest.tables.map((table) => [table.name, table]));
  const seededIds = new Map<string, Set<string>>();
  rows.forEach((row) => seededIds.set(row.table, (seededIds.get(row.table) ?? new Set()).add(row.id)));
  const duplicates = rows
    .filter((row, position) => rows.findIndex((other) => other.table === row.table && other.id === row.id) !== position)
    .map((row) => `${row.table}/${row.id}: seeded twice`);
  return [
    ...duplicates,
    ...rows.flatMap((row) => {
      const table = tables.get(row.table);
      return table ? rowProblems(row, table, seededIds) : [`${row.table}: no such table in the manifest`];
    }),
  ];
};
