import { Channel, Query } from "appwrite";
import { appwriteConfig, realtime, tablesDB } from "./appwrite";

const PAGE_SIZE = 500;

const at = (tableId, rowId) => ({ databaseId: appwriteConfig.databaseId, tableId, rowId });

export const listStoreRows = async (tableId, storeId) => {
  const rows = [];
  for (;;) {
    const cursor = rows.at(-1)?.$id;
    const queries = [Query.equal("storeId", storeId), Query.limit(PAGE_SIZE), ...(cursor ? [Query.cursorAfter(cursor)] : [])];
    const page = await tablesDB.listRows({ databaseId: appwriteConfig.databaseId, tableId, queries });
    rows.push(...page.rows);
    if (page.rows.length < PAGE_SIZE) return rows;
  }
};

export const getRow = (tableId, rowId) => tablesDB.getRow(at(tableId, rowId));

export const createRow = (tableId, rowId, data, permissions) => tablesDB.createRow({ ...at(tableId, rowId), data, permissions });

export const updateRow = (tableId, rowId, data) => tablesDB.updateRow({ ...at(tableId, rowId), data });

export const deleteRow = (tableId, rowId) => tablesDB.deleteRow(at(tableId, rowId));

export const subscribeToTables = (tableIds, onChange) => {
  const channels = tableIds.map((tableId) => Channel.tablesdb(appwriteConfig.databaseId).table(tableId).row());
  const subscription = realtime.subscribe(channels, (event) => {
    const row = event.payload;
    if (row?.$tableId) onChange({ tableId: row.$tableId, row, deleted: event.events.some((name) => name.endsWith(".delete")) });
  });
  return () => subscription.then((active) => active.unsubscribe());
};
