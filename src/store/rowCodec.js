import tables from "../../backend/appwrite/tables.json";

const JSON_COLUMNS = ["items", "payments", "lines", "extra", "data"];
const LIST_COLUMNS = ["items", "payments", "lines"];
const SERVER_COLUMNS = ["storeId", "createdBy"];
const SERVER_OWNED = { products: ["quantity"], parties: ["balance"], sales: ["number", "payments", "due"], purchases: ["lines"] };
const LEFTOVER_COLUMN = { products: "extra", parties: "extra", sales: "extra", purchases: "extra", stock_moves: "note", drafts: "data" };
const FIXED_VALUES = { drafts: { kind: "held_sale" } };
const RECORD_KEYS = ["id", "createdAt", "updatedAt"];

const columnsByTable = Object.fromEntries(tables.map((table) => [table.$id, Object.fromEntries(table.columns.map((column) => [column.key, column]))]));

const encodeValue = (column, value) => {
  if (value == null || value === "") return column.type === "varchar" || column.type === "text" ? value ?? null : null;
  if (JSON_COLUMNS.includes(column.key)) return JSON.stringify(value);
  if (column.type === "integer") return Math.round(Number(value)) || 0;
  if (column.type === "double") return Number(value) || 0;
  if (column.type === "boolean") return Boolean(value);
  if (["varchar", "text", "mediumtext"].includes(column.type)) return String(value).slice(0, column.size ?? undefined);
  return value;
};

const parseJson = (key, value) => {
  try {
    return JSON.parse(value) ?? (LIST_COLUMNS.includes(key) ? [] : {});
  } catch {
    return LIST_COLUMNS.includes(key) ? [] : {};
  }
};

const fitted = (json, size) => (size && json.length > size ? "{}" : json);

export const toRowData = (tableId, record, { update = false } = {}) => {
  const columns = columnsByTable[tableId];
  const leftover = LEFTOVER_COLUMN[tableId];
  const skipped = [...SERVER_COLUMNS, ...RECORD_KEYS, ...(update ? SERVER_OWNED[tableId] ?? [] : []), leftover];
  const data = { ...FIXED_VALUES[tableId] };
  const rest = {};
  Object.entries(record).forEach(([key, value]) => {
    if (skipped.includes(key) || value === undefined) return;
    if (columns[key]) data[key] = encodeValue(columns[key], value);
    else if (!(SERVER_OWNED[tableId] ?? []).includes(key)) rest[key] = value;
  });
  if (leftover) data[leftover] = fitted(JSON.stringify(rest), columns[leftover].size);
  return data;
};

export const fromRow = (tableId, row) => {
  const leftover = LEFTOVER_COLUMN[tableId];
  const record = leftover && row[leftover] ? parseJson(leftover, row[leftover]) : {};
  Object.entries(row).forEach(([key, value]) => {
    if (key.startsWith("$") || key === leftover || key === "storeId" || value == null || FIXED_VALUES[tableId]?.[key]) return;
    record[key] = JSON_COLUMNS.includes(key) ? parseJson(key, value) : value;
  });
  return { ...record, id: row.$id, createdAt: row.$createdAt, updatedAt: row.$updatedAt };
};
