import type { Column, Manifest, Table } from "./types.ts";

export const MAX_TEXT_SIZE = 2000;

export const BLOB_COLUMN_NAMES: readonly string[] = [
  "data",
  "extra",
  "json",
  "payload",
  "meta",
  "metadata",
  "blob",
  "attributes",
  "properties",
  "document",
  "state",
];

const TABLE_NAME = /^[a-z][a-z0-9_]*$/;
const COLUMN_NAME = /^[a-z][a-zA-Z0-9]*$/;

const duplicates = (names: readonly string[]): string[] =>
  names.filter((name, position) => names.indexOf(name) !== position);

const columnProblems = (table: Table, column: Column, tableNames: ReadonlySet<string>): string[] => {
  const where = `${table.name}.${column.name}`;
  return [
    ...(COLUMN_NAME.test(column.name) ? [] : [`${where}: column names are camelCase`]),
    ...(BLOB_COLUMN_NAMES.includes(column.name) ? [`${where}: catch-all columns are not allowed, use real columns`] : []),
    ...(column.type === "text" && (column.size ?? 0) > MAX_TEXT_SIZE
      ? [`${where}: text is limited to ${MAX_TEXT_SIZE} characters, store structured data in its own table`]
      : []),
    ...(column.type === "enum" && !column.values?.length ? [`${where}: enum needs values`] : []),
    ...(column.type === "ref" && !tableNames.has(column.references ?? "")
      ? [`${where}: references unknown table ${column.references}`]
      : []),
  ];
};

const tableProblems = (table: Table, tables: ReadonlyMap<string, Table>): string[] => {
  const tableNames = new Set(tables.keys());
  const columnNames = table.columns.map((column) => column.name);
  const known = new Set(columnNames);
  const parent = table.parent ? tables.get(table.parent.table) : undefined;
  const parentColumn = table.parent ? table.columns.find((column) => column.name === table.parent?.column) : undefined;
  const scopeColumn = "column" in table.scope ? table.scope.column : undefined;

  return [
    ...(TABLE_NAME.test(table.name) ? [] : [`${table.name}: table names are snake_case`]),
    ...duplicates(columnNames).map((name) => `${table.name}.${name}: duplicate column`),
    ...table.columns.flatMap((column) => columnProblems(table, column, tableNames)),
    ...table.indexes.flatMap((index) =>
      index.columns.filter((name) => !known.has(name)).map((name) => `${table.name}: index ${index.name} uses unknown column ${name}`),
    ),
    ...(scopeColumn && !known.has(scopeColumn) ? [`${table.name}: scope uses unknown column ${scopeColumn}`] : []),
    ...(table.scope.kind === "parent" && !table.parent ? [`${table.name}: parent scope needs a parent`] : []),
    ...(table.parent && !parent ? [`${table.name}: unknown parent table ${table.parent.table}`] : []),
    ...(table.parent && parentColumn?.references !== table.parent.table
      ? [`${table.name}: parent column must reference ${table.parent.table}`]
      : []),
    ...(parent && parent.policy !== table.policy ? [`${table.name}: must share its parent's sync policy`] : []),
    ...(parent && parent.origin !== table.origin ? [`${table.name}: must share its parent's origin`] : []),
    ...(table.origin === "server" && table.policy === "document" ? [`${table.name}: server tables cannot be documents`] : []),
  ];
};

export const manifestProblems = (manifest: Manifest): string[] => {
  const tables = new Map(manifest.tables.map((table) => [table.name, table]));
  return [
    ...(Number.isInteger(manifest.version) && manifest.version > 0 ? [] : ["version must be a positive integer"]),
    ...duplicates(manifest.tables.map((table) => table.name)).map((name) => `${name}: duplicate table`),
    ...manifest.tables
      .filter((table) => !manifest.modules.includes(table.module))
      .map((table) => `${table.name}: module ${table.module} is not enabled`),
    ...manifest.tables.flatMap((table) => tableProblems(table, tables)),
  ];
};

export const changeProblems = (previous: Manifest, next: Manifest): string[] => {
  const nextTables = new Map(next.tables.map((table) => [table.name, table]));
  const previousTables = new Map(previous.tables.map((table) => [table.name, table]));
  const removedOrChanged = previous.tables.flatMap((table) => {
    const after = nextTables.get(table.name);
    if (!after) return [`${table.name}: tables are never removed, deprecate them instead`];
    return table.columns.flatMap((column) => {
      const match = after.columns.find((candidate) => candidate.name === column.name);
      if (!match) return [`${table.name}.${column.name}: columns are never removed`];
      return match.type === column.type ? [] : [`${table.name}.${column.name}: column types never change, add a new column`];
    });
  });
  const newRequired = next.tables.flatMap((table) => {
    const before = previousTables.get(table.name);
    if (!before) return [];
    return table.columns
      .filter((column) => column.required && column.defaultValue === undefined)
      .filter((column) => !before.columns.some((candidate) => candidate.name === column.name))
      .map((column) => `${table.name}.${column.name}: a column added to an existing table must be optional or have a default`);
  });
  const sameVersion =
    removedOrChanged.length === 0 && JSON.stringify(previous) !== JSON.stringify(next) && next.version <= previous.version
      ? ["the schema changed, so the manifest version must rise"]
      : [];
  return [...removedOrChanged, ...newRequired, ...sameVersion];
};

export const assertValid = (manifest: Manifest): Manifest => {
  const problems = manifestProblems(manifest);
  if (problems.length) throw new Error(`Invalid manifest:\n${problems.join("\n")}`);
  return manifest;
};
