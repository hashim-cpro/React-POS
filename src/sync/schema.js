import tables from "../../backend/appwrite/tables.json";

export const RECORD_TABLES = {
  products: { label: "product", leftover: "extra", patchLocked: ["quantity"] },
  stock_moves: { label: "stock change", leftover: "note", immutable: true },
  parties: { label: "customer", leftover: "extra", patchLocked: ["balance"] },
  sales: { label: "sale", leftover: "extra", createLocked: ["number"], patchLocked: ["number", "payments", "due"] },
  purchases: { label: "purchase bill", leftover: "extra", patchLocked: ["lines"] },
  expenses: { label: "expense" },
  drafts: { label: "held sale", leftover: "data", fixed: { kind: "held_sale" } },
};

export const RECORD_TABLE_IDS = Object.keys(RECORD_TABLES);

export const JSON_COLUMNS = ["items", "payments", "lines"];

export const SERVER_COLUMNS = ["storeId", "createdBy"];

export const RECORD_KEYS = { id: "$id", createdAt: "$createdAt", updatedAt: "$updatedAt" };

export const CONFIG_TABLE = "store_config";

const columnsOf = (table) => Object.fromEntries(table.columns.map((column) => [column.key, column]));

export const COLUMNS = Object.fromEntries(tables.map((table) => [table.$id, columnsOf(table)]));

export const tableRules = (tableId) => {
  const rules = RECORD_TABLES[tableId];
  if (!rules) throw new Error(`${tableId} is not a synced table`);
  return rules;
};

export const tableLabel = (tableId) => RECORD_TABLES[tableId]?.label ?? tableId;
