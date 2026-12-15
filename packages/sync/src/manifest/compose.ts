import type { Column, Index, Manifest, Table } from "./types.ts";
import { assertValid } from "./validate.ts";

export interface Variant {
  name: string;
  version: number;
  modules?: readonly string[];
  addColumns?: Readonly<Record<string, readonly Column[]>>;
  addIndexes?: Readonly<Record<string, readonly Index[]>>;
  addTables?: readonly Table[];
}

export interface Schema {
  version: number;
  modules: readonly string[];
  tables: readonly Table[];
}

const extendTable = (table: Table, variant: Variant): Table => {
  const columns = variant.addColumns?.[table.name] ?? [];
  const indexes = variant.addIndexes?.[table.name] ?? [];
  const lockedRequired = columns.filter((column) => column.required && column.defaultValue === undefined);
  if (lockedRequired.length) {
    throw new Error(`${variant.name}: columns added to ${table.name} must be optional or have a default`);
  }
  return { ...table, columns: [...table.columns, ...columns], indexes: [...table.indexes, ...indexes] };
};

export const compose = (schema: Schema, variant?: Variant): Manifest => {
  if (!variant) return assertValid({ version: schema.version, modules: schema.modules, tables: schema.tables });

  const modules = variant.modules ?? schema.modules;
  const unknownModules = modules.filter((name) => !schema.modules.includes(name) && !variant.addTables?.some((table) => table.module === name));
  if (unknownModules.length) throw new Error(`${variant.name}: unknown modules ${unknownModules.join(", ")}`);

  const targets = [...Object.keys(variant.addColumns ?? {}), ...Object.keys(variant.addIndexes ?? {})];
  const missing = targets.filter((name) => !schema.tables.some((table) => table.name === name));
  if (missing.length) throw new Error(`${variant.name}: cannot extend unknown tables ${missing.join(", ")}`);

  const tables = [...schema.tables, ...(variant.addTables ?? [])]
    .filter((table) => modules.includes(table.module))
    .map((table) => extendTable(table, variant));

  return assertValid({ version: schema.version * 1000 + variant.version, modules, tables });
};
