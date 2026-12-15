export type ColumnType =
  | "text"
  | "integer"
  | "money"
  | "quantity"
  | "boolean"
  | "date"
  | "datetime"
  | "enum"
  | "ref";

export interface Column {
  name: string;
  type: ColumnType;
  required: boolean;
  label: string;
  size?: number;
  values?: readonly string[];
  references?: string;
  defaultValue?: string | number | boolean;
  filterable: boolean;
  system: boolean;
}

export type SyncPolicy = "record" | "append" | "document";

export type Origin = "device" | "server";

export type SyncScope =
  | { kind: "all" }
  | { kind: "recent"; days: number; column: string }
  | { kind: "open"; column: string }
  | { kind: "parent" };

export interface Index {
  name: string;
  columns: readonly string[];
  unique: boolean;
}

export interface Table {
  name: string;
  module: string;
  label: string;
  policy: SyncPolicy;
  origin: Origin;
  scope: SyncScope;
  parent?: { table: string; column: string };
  locked: boolean;
  columns: readonly Column[];
  indexes: readonly Index[];
}

export interface Manifest {
  version: number;
  modules: readonly string[];
  tables: readonly Table[];
}

export type Row = Record<string, string | number | boolean | null>;
