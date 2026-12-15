import type { AppwriteColumn } from "../src/appwriteTypes.ts";
import type { RemoteColumn, RemoteIndex, RemoteTable, SchemaApi } from "../src/schemaApi.ts";

interface FakeTable {
  settings: RemoteTable;
  columns: RemoteColumn[];
  indexes: RemoteIndex[];
}

const remoteColumn = (column: AppwriteColumn, status: string): RemoteColumn => ({
  key: column.key,
  type: column.type,
  status,
  required: column.required,
  default: column.default,
  size: "size" in column ? column.size : undefined,
  min: "min" in column ? column.min : undefined,
  max: "max" in column ? column.max : undefined,
  format: "format" in column ? column.format : undefined,
  elements: "elements" in column ? column.elements : undefined,
});

export const createFakeSchemaApi = (pollsUntilAvailable = 1) => {
  const teams = new Set<string>();
  const databases = new Set<string>();
  const tables = new Map<string, FakeTable>();
  const writes: string[] = [];
  const pending = new Map<object, number>();
  const tableKey = (databaseId: string, tableId: string) => `${databaseId}/${tableId}`;
  const table = (databaseId: string, tableId: string): FakeTable => {
    const found = tables.get(tableKey(databaseId, tableId));
    if (!found) throw new Error(`404 ${tableKey(databaseId, tableId)}`);
    return found;
  };
  const settle = <T extends { status: string }>(entries: T[]): T[] =>
    entries.map((entry) => {
      const left = pending.get(entry) ?? 0;
      if (left > 0) pending.set(entry, left - 1);
      else entry.status = "available";
      return { ...entry };
    });
  const processing = <T extends object>(entry: T): T => {
    pending.set(entry, pollsUntilAvailable);
    return entry;
  };

  const api: SchemaApi = {
    hasTeam: async (teamId) => teams.has(teamId),
    createTeam: async (team) => {
      writes.push(`team ${team.$id}`);
      teams.add(team.$id);
    },
    hasDatabase: async (databaseId) => databases.has(databaseId),
    createDatabase: async (database) => {
      writes.push(`database ${database.$id}`);
      databases.add(database.$id);
    },
    findTable: async (databaseId, tableId) => tables.get(tableKey(databaseId, tableId))?.settings,
    createTable: async (entry) => {
      if (!databases.has(entry.databaseId)) throw new Error(`404 database ${entry.databaseId}`);
      writes.push(`table ${entry.$id}`);
      tables.set(tableKey(entry.databaseId, entry.$id), {
        settings: { name: entry.name, enabled: entry.enabled, rowSecurity: entry.rowSecurity, permissions: [...entry.$permissions] },
        columns: [],
        indexes: [],
      });
    },
    updateTable: async (entry) => {
      writes.push(`update table ${entry.$id}`);
      table(entry.databaseId, entry.$id).settings = { name: entry.name, enabled: entry.enabled, rowSecurity: entry.rowSecurity, permissions: [...entry.$permissions] };
    },
    listColumns: async (databaseId, tableId) => settle(table(databaseId, tableId).columns),
    createColumn: async (databaseId, tableId, column) => {
      writes.push(`column ${tableId}.${column.key}`);
      table(databaseId, tableId).columns.push(processing(remoteColumn(column, "processing")));
    },
    updateColumn: async (databaseId, tableId, column) => {
      writes.push(`update column ${tableId}.${column.key}`);
      const columns = table(databaseId, tableId).columns;
      columns.splice(columns.findIndex((entry) => entry.key === column.key), 1, remoteColumn(column, "available"));
    },
    listIndexes: async (databaseId, tableId) => settle(table(databaseId, tableId).indexes),
    createIndex: async (databaseId, tableId, index) => {
      const target = table(databaseId, tableId);
      const unavailable = index.columns.filter((key) => target.columns.find((entry) => entry.key === key)?.status !== "available");
      if (unavailable.length) throw new Error(`index ${index.key} uses columns that are not available: ${unavailable.join(", ")}`);
      writes.push(`index ${tableId}.${index.key}`);
      target.indexes.push(processing({ key: index.key, type: index.type, status: "processing", columns: [...index.columns] }));
    },
  };

  return { api, writes, tables, table };
};
