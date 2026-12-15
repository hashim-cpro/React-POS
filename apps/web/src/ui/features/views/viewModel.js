import createId from "../../../lib/id";
import { COMPARISON_SYMBOLS, isFilterSet } from "../../../lib/rowFilters";
import { formatFieldValue, formatFilterKey } from "./fields";
import { isNumericField } from "./fieldTypes";

export const LAYOUTS = [
  { id: "table", label: "Table", description: "rows and columns, totals" },
  { id: "board", label: "Board", description: "cards in lanes by a field" },
  { id: "grid", label: "Grid", description: "product tiles, like the till" },
  { id: "list", label: "List", description: "one line per row, no columns" },
  { id: "chart", label: "Chart", description: "bars or lines from a column" },
];

export const ROW_HEIGHTS = [
  { value: "compact", label: "Compact" },
  { value: "comfortable", label: "Comfortable" },
];

export const AUDIENCES = [
  { value: true, label: "Everyone" },
  { value: false, label: "Just me" },
];

export const layoutLabel = (id) => LAYOUTS.find((layout) => layout.id === id)?.label ?? "Table";

export const defaultWidth = (field) => field.width ?? (isNumericField(field) ? 104 : 160);

export const viewColumns = (view, fields, keyField) => {
  const byId = Object.fromEntries(fields.map((field) => [field.id, field]));
  const listed = (view.columns ?? []).filter((column) => byId[column.field]);
  const unlisted = fields.filter((field) => !listed.some((column) => column.field === field.id)).map((field) => ({ field: field.id, hidden: true }));
  const all = [...listed, ...unlisted].map((column) => ({ ...column, width: column.width ?? defaultWidth(byId[column.field]) }));
  const key = all.find((column) => column.field === keyField) ?? { field: keyField, width: defaultWidth(byId[keyField]) };
  const rest = all.filter((column) => column.field !== keyField);
  return [{ ...key, pinned: true, hidden: false }, ...rest.filter((column) => column.pinned && !column.hidden), ...rest.filter((column) => !column.pinned || column.hidden)].map(
    (column) => ({ ...column, fieldDef: byId[column.field] })
  );
};

const SORT_WORDS = {
  number: ["lowest first", "highest first"],
  date: ["oldest first", "newest first"],
  text: ["A to Z", "Z to A"],
};

const sortWordsFor = (field) => {
  if (field.type === "date") return SORT_WORDS.date;
  return isNumericField(field) ? SORT_WORDS.number : SORT_WORDS.text;
};

export const describeSortEntry = ({ field, dir }, fieldsById) => {
  const definition = fieldsById[field];
  if (!definition) return "";
  return `${definition.name.toLowerCase()}, ${sortWordsFor(definition)[dir === "desc" ? 1 : 0]}`;
};

export const sortArrow = (dir) => (dir === "desc" ? "↓" : "↑");

export const describeFilterValue = (filter, field, fieldsById) => {
  if (filter.op === "in") return [filter.value].flat().map((key) => formatFilterKey(field, key)).join(", ");
  if (filter.op === "between") {
    const { min, max } = filter.value ?? {};
    const format = (value) => formatFieldValue(field, Number(value));
    if (min !== "" && min !== undefined && max !== "" && max !== undefined) return `${format(min)} – ${format(max)}`;
    return min !== "" && min !== undefined ? `≥ ${format(min)}` : `≤ ${format(max)}`;
  }
  if (filter.op === "empty") return "Empty";
  const operand = filter.value && typeof filter.value === "object" ? fieldsById[filter.value.field]?.name.toLowerCase() : formatFieldValue(field, filter.value);
  return `${COMPARISON_SYMBOLS[filter.op] ?? filter.op} ${operand}`;
};

export const describeFilters = (filters, fieldsById) =>
  filters
    .filter(isFilterSet)
    .map((filter) => fieldsById[filter.field] && `${fieldsById[filter.field].name} ${describeFilterValue(filter, fieldsById[filter.field], fieldsById)}`)
    .filter(Boolean)
    .join(" · ");

export const newView = (list, { name, layout = "table", base, shared = true }) => ({
  columns: list.views[0]?.columns ?? [],
  filters: [],
  sort: list.views[0]?.sort ?? [],
  group: null,
  rows: "compact",
  locked: false,
  ...(base ? structuredClone(stripMeta(base)) : {}),
  id: createId("view"),
  page: list.page,
  name,
  layout,
  shared,
});

export const stripMeta = (view) => {
  const copy = { ...view };
  delete copy.builtIn;
  return copy;
};

export const queryEquals = (left, right) => JSON.stringify(left ?? null) === JSON.stringify(right ?? null);

export const encodeSort = (sort) => (sort ?? []).map(({ field, dir }) => `${dir === "desc" ? "-" : ""}${field}`).join(",");

export const decodeSort = (text) =>
  text
    .split(",")
    .filter(Boolean)
    .map((part) => (part.startsWith("-") ? { field: part.slice(1), dir: "desc" } : { field: part, dir: "asc" }));

export const decodeFilters = (text) => {
  try {
    const filters = JSON.parse(text);
    return Array.isArray(filters) ? filters : null;
  } catch {
    return null;
  }
};

export const formatTotal = (kind, field, value) => {
  if (value === null || value === undefined) return "—";
  if (kind === "count" || kind === "empty") return Number(value).toLocaleString("en-US");
  return isNumericField(field) ? formatFieldValue(field, value) : "—";
};
