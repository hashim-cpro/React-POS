export type ColumnDefault = string | number | boolean | null;

interface BaseColumn {
  key: string;
  required: boolean;
  array: false;
  default: ColumnDefault;
}

export interface VarcharColumn extends BaseColumn {
  type: "varchar";
  size: number;
}

export interface IntegerColumn extends BaseColumn {
  type: "integer";
  min?: number;
  max?: number;
}

export interface BooleanColumn extends BaseColumn {
  type: "boolean";
}

export interface DatetimeColumn extends BaseColumn {
  type: "datetime";
}

export interface EnumColumn extends BaseColumn {
  type: "string";
  format: "enum";
  elements: string[];
}

export type AppwriteColumn = VarcharColumn | IntegerColumn | BooleanColumn | DatetimeColumn | EnumColumn;

export interface AppwriteIndex {
  key: string;
  type: "key" | "unique";
  columns: string[];
  orders: ("asc" | "desc")[];
}

export interface AppwriteTable {
  $id: string;
  $permissions: string[];
  databaseId: string;
  name: string;
  enabled: boolean;
  rowSecurity: boolean;
  columns: AppwriteColumn[];
  indexes: AppwriteIndex[];
}

export interface AppwriteDatabase {
  $id: string;
  name: string;
  enabled: boolean;
}

export interface AppwriteTeam {
  $id: string;
  name: string;
}

export interface AppwriteFunction {
  $id: string;
  name: string;
  enabled: boolean;
  logging: boolean;
  runtime: string;
  scopes: string[];
  events: string[];
  execute: string[];
  schedule: string;
  timeout: number;
  entrypoint: string;
  commands: string;
  path: string;
}

export interface AppwriteProjectConfig {
  projectId: string;
  projectName: string;
  endpoint: string;
  tablesDB: AppwriteDatabase[];
  tables: AppwriteTable[];
  teams: AppwriteTeam[];
  functions: AppwriteFunction[];
}
