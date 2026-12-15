export const VIEWS_TABLE = "views";
export const VIEW_COLUMNS_TABLE = "view_columns";
export const VIEW_FILTERS_TABLE = "view_filters";
export const VIEW_FILTER_VALUES_TABLE = "view_filter_values";
export const VIEW_PHONE_FIELDS_TABLE = "view_phone_fields";
export const VIEW_TABLES = [VIEWS_TABLE, VIEW_COLUMNS_TABLE, VIEW_FILTERS_TABLE, VIEW_FILTER_VALUES_TABLE, VIEW_PHONE_FIELDS_TABLE];

const OPERATORS = { in: "any_of", between: "between", empty: "empty", eq: "is", gt: "greater", lt: "less", gte: "at_least", lte: "at_most" };
const OPS = Object.fromEntries(Object.entries(OPERATORS).map(([op, operator]) => [operator, op]));

const text = (value) => (value === undefined || value === null || value === "" ? null : String(value));

const isFieldOperand = (value) => Boolean(value) && typeof value === "object";

const comparison = {
  encode: (value) => (isFieldOperand(value) ? { valueColumn: value.field } : { value: text(value) }),
  decode: (row) => (row.valueColumn ? { field: row.valueColumn } : Number(row.value)),
};

const FILTER_VALUES = {
  in: { encode: () => ({}), decode: (_, values) => values },
  between: { encode: (value) => ({ value: text(value?.min), valueTo: text(value?.max) }), decode: (row) => ({ min: row.value ?? "", max: row.valueTo ?? "" }) },
  empty: { encode: () => ({}), decode: () => undefined },
};

const filterValues = (op) => FILTER_VALUES[op] ?? comparison;

const filterRecord = (filter, position) => ({
  row: { columnKey: filter.field, operator: OPERATORS[filter.op], position, value: null, valueTo: null, valueColumn: null, ...filterValues(filter.op).encode(filter.value) },
  values: filter.op === "in" ? [filter.value].flat().map(String) : [],
});

const columnRow = (column, position) => ({
  columnKey: column.field,
  position,
  width: column.width === undefined ? null : Math.round(column.width),
  visible: !column.hidden,
  total: column.total ?? "none",
  pinned: Boolean(column.pinned),
});

export const viewToRecord = (view, position, staffId) => ({
  view: {
    id: view.id,
    page: view.page,
    name: view.name,
    layout: view.layout,
    sortColumn: view.sort?.[0]?.field ?? null,
    sortDirection: view.sort?.[0]?.dir ?? null,
    groupColumn: view.group?.field ?? null,
    position,
    staffId: view.shared === false ? staffId : null,
    rowHeight: view.rows ?? "compact",
    locked: Boolean(view.locked),
    boardColumn: view.board?.field ?? null,
    chartValueColumn: view.chart?.value ?? null,
    chartByColumn: view.chart?.by ?? null,
    phoneCustom: Boolean(view.phone),
    phoneFigureColumn: view.phone?.figure ?? null,
  },
  columns: (view.columns ?? []).map(columnRow),
  filters: (view.filters ?? []).map(filterRecord),
  phoneFields: (view.phone?.meta ?? []).map((columnKey, position) => ({ columnKey, position })),
});

const toColumn = (row) => ({
  field: row.columnKey,
  ...(row.width !== null && { width: row.width }),
  ...(!row.visible && { hidden: true }),
  ...(row.pinned && { pinned: true }),
  ...(row.total !== "none" && { total: row.total }),
});

const toFilter = (row, values) => {
  const op = OPS[row.operator];
  const value = filterValues(op).decode(row, values);
  return { field: row.columnKey, op, ...(value !== undefined && { value }) };
};

const toChart = (row) =>
  row.chartValueColumn || row.chartByColumn ? { ...(row.chartValueColumn && { value: row.chartValueColumn }), ...(row.chartByColumn && { by: row.chartByColumn }) } : undefined;

export const rowsToView = (row, { columns, filters, filterValues: values, phoneFields }) => ({
  id: row.id,
  page: row.page,
  name: row.name,
  layout: row.layout,
  shared: !row.staffId,
  locked: row.locked,
  rows: row.rowHeight,
  columns: columns.map(toColumn),
  filters: filters.map((filter) => toFilter(filter, values.filter((entry) => entry.filterId === filter.id).map((entry) => entry.value ?? ""))),
  sort: row.sortColumn ? [{ field: row.sortColumn, dir: row.sortDirection ?? "asc" }] : [],
  group: row.groupColumn ? { field: row.groupColumn } : null,
  board: row.boardColumn ? { field: row.boardColumn } : undefined,
  chart: toChart(row),
  phone: row.phoneCustom ? { figure: row.phoneFigureColumn ?? undefined, meta: phoneFields.map((entry) => entry.columnKey) } : undefined,
});
