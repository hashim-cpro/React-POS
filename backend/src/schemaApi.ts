import type { AppwriteColumn, AppwriteDatabase, AppwriteIndex, AppwriteTable, AppwriteTeam, ColumnDefault } from "./appwriteTypes.ts";

export interface RemoteColumn {
  key: string;
  type: string;
  status: string;
  required: boolean;
  default?: ColumnDefault | undefined;
  size?: number | undefined;
  min?: number | undefined;
  max?: number | undefined;
  format?: string | undefined;
  elements?: string[] | undefined;
}

export interface RemoteIndex {
  key: string;
  type: string;
  status: string;
  columns: string[];
}

export interface RemoteTable {
  name: string;
  enabled: boolean;
  rowSecurity: boolean;
  permissions: string[];
}

export interface SchemaApi {
  hasTeam(teamId: string): Promise<boolean>;
  createTeam(team: AppwriteTeam): Promise<void>;
  hasDatabase(databaseId: string): Promise<boolean>;
  createDatabase(database: AppwriteDatabase): Promise<void>;
  findTable(databaseId: string, tableId: string): Promise<RemoteTable | undefined>;
  createTable(table: AppwriteTable): Promise<void>;
  updateTable(table: AppwriteTable): Promise<void>;
  listColumns(databaseId: string, tableId: string): Promise<RemoteColumn[]>;
  createColumn(databaseId: string, tableId: string, column: AppwriteColumn): Promise<void>;
  updateColumn(databaseId: string, tableId: string, column: AppwriteColumn): Promise<void>;
  listIndexes(databaseId: string, tableId: string): Promise<RemoteIndex[]>;
  createIndex(databaseId: string, tableId: string, index: AppwriteIndex): Promise<void>;
}

