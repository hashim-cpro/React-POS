import { SyncValidationError } from "./errors";
import { COLUMNS, JSON_COLUMNS, RECORD_KEYS, SERVER_COLUMNS, tableLabel, tableRules } from "./schema";

const TEXT_TYPES = ["varchar", "text", "mediumtext", "longtext", "string"];
const MODES = { create: "create", patch: "patch" };

const isJsonColumn = (tableId, key) => JSON_COLUMNS.includes(key) || tableRules(tableId).leftover === key;

const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

const toNumber = (value) => (typeof value === "string" && value.trim() !== "" ? Number(value) : value);

const textOf = (value) => (typeof value === "number" && Number.isFinite(value) ? String(value) : value);

const encodeText = (column, value, problem) => {
  const text = textOf(value);
  if (typeof text !== "string") return problem("must be text");
  if (column.size && text.length > column.size) return problem(`is too long (${text.length} of ${column.size} characters)`);
  return text;
};

const encodeJson = (column, value, problem) => {
  if (typeof value !== "object") return problem("must be a list or object");
  let text;
  try {
    text = JSON.stringify(value);
  } catch {
    return problem("can't be stored");
  }
  if (column.size && text.length > column.size) return problem(`is too large (${text.length} of ${column.size} characters)`);
  return text;
};

const encodeNumber = (column, value, problem) => {
  const number = toNumber(value);
  if (typeof number !== "number" || !Number.isFinite(number)) return problem("must be a number");
  if (column.type === "integer" && !Number.isInteger(number)) return problem("must be a whole number");
  if (column.min != null && number < column.min) return problem(`must be at least ${column.min}`);
  if (column.max != null && number > column.max) return problem(`must be at most ${column.max}`);
  return number;
};

const encodeDate = (value, problem) => {
  const date = value instanceof Date ? value : new Date(value);
  if (typeof value !== "string" && !(value instanceof Date)) return problem("must be a date");
  if (Number.isNaN(date.getTime())) return problem("must be a valid date");
  return date.toISOString();
};

const encodeEnum = (column, value, problem) =>
  column.elements.includes(value) ? value : problem(`must be one of ${column.elements.join(", ")}`);

const encodeValue = (tableId, column, value, problem) => {
  if (value === null || value === undefined || value === "") {
    if (column.required) return problem("is required");
    return value === "" && TEXT_TYPES.includes(column.type) ? "" : null;
  }
  if (isJsonColumn(tableId, column.key)) return encodeJson(column, value, problem);
  if (column.elements?.length) return encodeEnum(column, value, problem);
  if (TEXT_TYPES.includes(column.type)) return encodeText(column, value, problem);
  if (column.type === "integer" || column.type === "double") return encodeNumber(column, value, problem);
  if (column.type === "boolean") return typeof value === "boolean" ? value : problem("must be yes or no");
  if (column.type === "datetime") return encodeDate(value, problem);
  return problem(`has an unsupported column type ${column.type}`);
};

const isRecordKey = (key) => key in RECORD_KEYS || SERVER_COLUMNS.includes(key);

export const splitChanges = (tableId, changes) => {
  const { leftover, fixed = {} } = tableRules(tableId);
  const columns = COLUMNS[tableId];
  const columnChanges = {};
  const leftoverChanges = {};
  const unknown = [];
  Object.entries(changes).forEach(([key, value]) => {
    if (isRecordKey(key) || key in fixed) return;
    if (columns[key] && key !== leftover) columnChanges[key] = value;
    else if (leftover) leftoverChanges[key] = value;
    else unknown.push(key);
  });
  return { columnChanges, leftoverChanges, unknown };
};

const lockedKeys = (tableId, mode, changes) => {
  const rules = tableRules(tableId);
  const locked = mode === MODES.patch ? rules.patchLocked ?? [] : rules.createLocked ?? [];
  return locked.filter((key) => key in changes && changes[key] !== undefined);
};

const encodeColumns = (tableId, values, problems) => {
  const columns = COLUMNS[tableId];
  const data = {};
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined) return;
    let failed = false;
    const problem = (text) => {
      failed = true;
      problems.push(`${key} ${text}`);
    };
    const encoded = encodeValue(tableId, columns[key], value, problem);
    if (!failed) data[key] = encoded;
  });
  return data;
};

const definedEntries = (object) => Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined));

export const mergeLeftover = (stored, changes) => {
  const merged = { ...(isPlainObject(stored) ? stored : {}), ...changes };
  return definedEntries(merged);
};

const fail = (tableId, problems) => {
  if (problems.length) throw new SyncValidationError(tableLabel(tableId), problems);
};

export const encodeCreate = (tableId, record) => {
  const { leftover, fixed = {} } = tableRules(tableId);
  const problems = [];
  const { columnChanges, leftoverChanges, unknown } = splitChanges(tableId, record);
  unknown.forEach((key) => problems.push(`${key} isn't a field of a ${tableLabel(tableId)}`));
  lockedKeys(tableId, MODES.create, record).forEach((key) => problems.push(`${key} is set by the server`));
  const data = { ...encodeColumns(tableId, columnChanges, problems), ...fixed };
  Object.values(COLUMNS[tableId])
    .filter((column) => column.required && !SERVER_COLUMNS.includes(column.key) && column.key !== leftover && data[column.key] == null)
    .forEach((column) => problems.push(`${column.key} is required`));
  if (leftover) Object.assign(data, encodeColumns(tableId, { [leftover]: mergeLeftover({}, leftoverChanges) }, problems));
  fail(tableId, problems);
  return data;
};

export const encodePatch = (tableId, changes, storedLeftover) => {
  const { leftover, immutable } = tableRules(tableId);
  const problems = [];
  if (immutable) problems.push(`a ${tableLabel(tableId)} can't be edited, only undone`);
  const { columnChanges, leftoverChanges, unknown } = splitChanges(tableId, changes);
  unknown.forEach((key) => problems.push(`${key} isn't a field of a ${tableLabel(tableId)}`));
  lockedKeys(tableId, MODES.patch, changes).forEach((key) => problems.push(`${key} can only be changed through its own action`));
  const data = encodeColumns(tableId, columnChanges, problems);
  const touchesLeftover = Boolean(leftover) && Object.keys(leftoverChanges).length > 0;
  if (touchesLeftover && storedLeftover !== undefined) {
    Object.assign(data, encodeColumns(tableId, { [leftover]: mergeLeftover(storedLeftover, leftoverChanges) }, problems));
  }
  fail(tableId, problems);
  return { data, touchesLeftover };
};

export const validatePatch = (tableId, changes) => encodePatch(tableId, changes, {});

const parseJson = (text) => {
  if (typeof text !== "string") return { ok: true, value: text };
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, value: undefined };
  }
};

const fallbackFor = (tableId, key) => (tableRules(tableId).leftover === key ? {} : []);

export const parseLeftover = (tableId, row) => {
  const { leftover } = tableRules(tableId);
  if (!leftover || row[leftover] == null) return {};
  const { ok, value } = parseJson(row[leftover]);
  return ok && isPlainObject(value) ? value : {};
};

export const findCorruption = (tableId, row) =>
  Object.keys(row).filter((key) => isJsonColumn(tableId, key) && row[key] != null && !parseJson(row[key]).ok);

export const decodeRow = (tableId, row) => {
  const { leftover, fixed = {} } = tableRules(tableId);
  const record = parseLeftover(tableId, row);
  Object.entries(row).forEach(([key, value]) => {
    if (key.startsWith("$") || key === leftover || key === "storeId" || key in fixed || value == null) return;
    if (!isJsonColumn(tableId, key)) {
      record[key] = value;
      return;
    }
    const { ok, value: parsed } = parseJson(value);
    record[key] = ok && parsed != null ? parsed : fallbackFor(tableId, key);
  });
  return { ...record, id: row.$id, createdAt: row.$createdAt, updatedAt: row.$updatedAt };
};
