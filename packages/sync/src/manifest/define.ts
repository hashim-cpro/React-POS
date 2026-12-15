import type { Column, ColumnType, Index, Origin, SyncPolicy, SyncScope, Table } from "./types.ts";

interface ColumnOptions {
  required?: boolean;
  label?: string;
  size?: number;
  defaultValue?: string | number | boolean;
  filterable?: boolean;
}

const ID_SIZE = 36;
const DEFAULT_TEXT_SIZE = 255;

export const humanize = (name: string): string => {
  const words = name
    .replace(/Id$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const build = (name: string, type: ColumnType, options: ColumnOptions, extra: Partial<Column> = {}): Column => ({
  name,
  type,
  required: options.required ?? false,
  label: options.label ?? humanize(name),
  filterable: options.filterable ?? true,
  system: false,
  ...(options.size === undefined ? {} : { size: options.size }),
  ...(options.defaultValue === undefined ? {} : { defaultValue: options.defaultValue }),
  ...extra,
});

export const column = {
  text: (name: string, options: ColumnOptions = {}) =>
    build(name, "text", { ...options, size: options.size ?? DEFAULT_TEXT_SIZE }),
  integer: (name: string, options: ColumnOptions = {}) => build(name, "integer", options),
  money: (name: string, options: ColumnOptions = {}) => build(name, "money", options),
  quantity: (name: string, options: ColumnOptions = {}) => build(name, "quantity", options),
  boolean: (name: string, options: ColumnOptions = {}) => build(name, "boolean", options),
  date: (name: string, options: ColumnOptions = {}) => build(name, "date", options),
  datetime: (name: string, options: ColumnOptions = {}) => build(name, "datetime", options),
  enum: (name: string, values: readonly string[], options: ColumnOptions = {}) =>
    build(name, "enum", options, { values }),
  ref: (name: string, references: string, options: ColumnOptions = {}) =>
    build(name, "ref", { ...options, size: ID_SIZE }, { references }),
};

export const index = (name: string, columns: readonly string[], unique = false): Index => ({ name, columns, unique });

const systemColumn = (name: string, type: ColumnType, required: boolean): Column => ({
  ...build(name, type, { required, filterable: false, ...(type === "text" ? { size: ID_SIZE } : {}) }),
  system: true,
});

const systemColumns = (policy: SyncPolicy): Column[] => [
  systemColumn("id", "text", true),
  systemColumn("createdAt", "datetime", true),
  systemColumn("updatedAt", "datetime", true),
  systemColumn("createdBy", "text", false),
  systemColumn("deviceId", "text", false),
  ...(policy === "append" ? [] : [systemColumn("deletedAt", "datetime", false)]),
];

interface TableOptions {
  name: string;
  module: string;
  label?: string;
  policy: SyncPolicy;
  origin?: Origin;
  scope?: SyncScope;
  parent?: { table: string; column: string };
  locked?: boolean;
  columns: readonly Column[];
  indexes?: readonly Index[];
}

export const table = (options: TableOptions): Table => ({
  name: options.name,
  module: options.module,
  label: options.label ?? humanize(options.name).replace(/_/g, " "),
  policy: options.policy,
  origin: options.origin ?? "device",
  scope: options.scope ?? (options.parent ? { kind: "parent" } : { kind: "all" }),
  ...(options.parent ? { parent: options.parent } : {}),
  locked: options.locked ?? false,
  columns: [...systemColumns(options.policy), ...options.columns],
  indexes: options.indexes ?? [],
});
