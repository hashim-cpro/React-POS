import { OrderBy, Query, TablesDBIndexType } from "node-appwrite";
import type { AppwriteColumn, AppwriteIndex } from "./appwriteTypes.ts";
import { isNotFound, type AppwriteServices } from "./appwriteClient.ts";
import type { RemoteColumn, RemoteIndex, SchemaApi } from "./schemaApi.ts";

const LIST_LIMIT = [Query.limit(500)];

const exists = async (read: () => Promise<unknown>): Promise<boolean> => {
  try {
    await read();
    return true;
  } catch (error) {
    if (isNotFound(error)) return false;
    throw error;
  }
};

const field = <T>(source: object, name: string): T | undefined =>
  name in source ? (source[name as keyof typeof source] as T) : undefined;

const toRemoteColumn = (column: { key: string; type: string; status: string; required: boolean }): RemoteColumn => ({
  key: column.key,
  type: column.type,
  status: column.status,
  required: column.required,
  default: field(column, "default"),
  size: field(column, "size"),
  min: field(column, "min"),
  max: field(column, "max"),
  format: field(column, "format"),
  elements: field(column, "elements"),
});

const toRemoteIndex = (index: { key: string; type: string; status: string; columns: string[] }): RemoteIndex => ({
  key: index.key,
  type: index.type,
  status: index.status,
  columns: index.columns,
});

const INDEX_TYPES = { key: TablesDBIndexType.Key, unique: TablesDBIndexType.Unique } as const;

const ORDERS = { asc: OrderBy.Asc, desc: OrderBy.Desc } as const;

export const appwriteSchemaApi = ({ tables, teams }: AppwriteServices): SchemaApi => {
  const createColumn = async (databaseId: string, tableId: string, column: AppwriteColumn): Promise<void> => {
    const target = { databaseId, tableId, key: column.key, required: column.required };
    switch (column.type) {
      case "varchar":
        await tables.createVarcharColumn({ ...target, size: column.size, xdefault: column.default as string | null });
        return;
      case "integer":
        await tables.createIntegerColumn({ ...target, xdefault: column.default as number | null, min: column.min ?? null, max: column.max ?? null });
        return;
      case "boolean":
        await tables.createBooleanColumn({ ...target, xdefault: column.default as boolean | null });
        return;
      case "datetime":
        await tables.createDatetimeColumn({ ...target, xdefault: column.default as string | null });
        return;
      case "string":
        await tables.createEnumColumn({ ...target, elements: column.elements, xdefault: column.default as string | null });
        return;
    }
  };

  const updateColumn = async (databaseId: string, tableId: string, column: AppwriteColumn): Promise<void> => {
    const target = { databaseId, tableId, key: column.key, required: column.required };
    switch (column.type) {
      case "varchar":
        await tables.updateVarcharColumn({ ...target, size: column.size, xdefault: column.default as string | null });
        return;
      case "integer":
        await tables.updateIntegerColumn({ ...target, xdefault: column.default as number | null, min: column.min ?? null, max: column.max ?? null });
        return;
      case "boolean":
        await tables.updateBooleanColumn({ ...target, xdefault: column.default as boolean | null });
        return;
      case "datetime":
        await tables.updateDatetimeColumn({ ...target, xdefault: column.default as string | null });
        return;
      case "string":
        await tables.updateEnumColumn({ ...target, elements: column.elements, xdefault: column.default as string | null });
        return;
    }
  };

  return {
    hasTeam: (teamId) => exists(() => teams.get({ teamId })),
    createTeam: async (team) => {
      await teams.create({ teamId: team.$id, name: team.name });
    },
    hasDatabase: (databaseId) => exists(() => tables.get({ databaseId })),
    createDatabase: async (database) => {
      await tables.create({ databaseId: database.$id, name: database.name, enabled: database.enabled });
    },
    findTable: async (databaseId, tableId) => {
      try {
        const table = await tables.getTable({ databaseId, tableId });
        return { name: table.name, enabled: table.enabled, rowSecurity: table.rowSecurity, permissions: table.$permissions };
      } catch (error) {
        if (isNotFound(error)) return undefined;
        throw error;
      }
    },
    createTable: async (table) => {
      await tables.createTable({
        databaseId: table.databaseId,
        tableId: table.$id,
        name: table.name,
        permissions: table.$permissions,
        rowSecurity: table.rowSecurity,
        enabled: table.enabled,
      });
    },
    updateTable: async (table) => {
      await tables.updateTable({
        databaseId: table.databaseId,
        tableId: table.$id,
        name: table.name,
        permissions: table.$permissions,
        rowSecurity: table.rowSecurity,
        enabled: table.enabled,
      });
    },
    listColumns: async (databaseId, tableId) => (await tables.listColumns({ databaseId, tableId, queries: LIST_LIMIT })).columns.map(toRemoteColumn),
    createColumn,
    updateColumn,
    listIndexes: async (databaseId, tableId) => (await tables.listIndexes({ databaseId, tableId, queries: LIST_LIMIT })).indexes.map(toRemoteIndex),
    createIndex: async (databaseId: string, tableId: string, index: AppwriteIndex) => {
      await tables.createIndex({
        databaseId,
        tableId,
        key: index.key,
        type: INDEX_TYPES[index.type],
        columns: index.columns,
        orders: index.orders.map((order) => ORDERS[order]),
      });
    },
  };
};
