import type { Index, Manifest, Table } from "@orderup/sync";
import type { AppwriteIndex, AppwriteProjectConfig, AppwriteTable } from "./appwriteTypes.ts";
import { toAppwriteColumns } from "./columns.ts";
import { tablePermissions } from "./permissions.ts";
import { PROJECT } from "./project.ts";

const toAppwriteIndex = (index: Index): AppwriteIndex => ({
  key: index.name,
  type: index.unique ? "unique" : "key",
  columns: [...index.columns],
  orders: index.columns.map(() => "asc"),
});

const toAppwriteTable = (table: Table): AppwriteTable => ({
  $id: table.name,
  $permissions: tablePermissions(table),
  databaseId: PROJECT.databaseId,
  name: table.label,
  enabled: true,
  rowSecurity: true,
  columns: toAppwriteColumns(table.columns),
  indexes: table.indexes.map(toAppwriteIndex),
});

export const toAppwriteConfig = (manifest: Manifest): AppwriteProjectConfig => ({
  projectId: PROJECT.id,
  projectName: PROJECT.name,
  endpoint: PROJECT.endpoint,
  tablesDB: [{ $id: PROJECT.databaseId, name: PROJECT.databaseName, enabled: true }],
  tables: manifest.tables.map(toAppwriteTable),
  teams: [{ $id: PROJECT.teamId, name: PROJECT.teamName }],
});
