import { ID, Query } from "node-appwrite";
import { DATABASE_ID } from "./policy.js";

export const createRows = (tables) => {
  const at = (tableId, rowId) => ({ databaseId: DATABASE_ID, tableId, rowId });

  const find = async (tableId, filters) => {
    const { rows } = await tables.listRows({
      databaseId: DATABASE_ID,
      tableId,
      queries: [...Object.entries(filters).map(([column, value]) => Query.equal(column, value)), Query.limit(1)],
    });
    return rows[0] ?? null;
  };

  const list = async (tableId, filters) => {
    const { rows } = await tables.listRows({
      databaseId: DATABASE_ID,
      tableId,
      queries: [...Object.entries(filters).map(([column, value]) => Query.equal(column, value)), Query.limit(500)],
    });
    return rows;
  };

  const get = (tableId, rowId) => tables.getRow(at(tableId, rowId)).catch(() => null);

  const create = (tableId, data, permissions = [], rowId = ID.unique()) =>
    tables.createRow({ ...at(tableId, rowId), data, permissions });

  const update = (tableId, rowId, data, permissions) =>
    tables.updateRow({ ...at(tableId, rowId), data, ...(permissions ? { permissions } : {}) });

  const remove = (tableId, rowId) => tables.deleteRow(at(tableId, rowId)).catch(() => null);

  const adjust = (tableId, rowId, column, delta) => {
    if (!delta) return null;
    const change = { ...at(tableId, rowId), column, value: Math.abs(delta) };
    const request = delta > 0 ? tables.incrementRowColumn(change) : tables.decrementRowColumn(change);
    return request.catch(() => null);
  };

  return { find, list, get, create, update, remove, adjust };
};
