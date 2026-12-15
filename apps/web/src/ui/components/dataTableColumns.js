import { CHECK_WIDTH } from "./tableStyles";

export const MIN_COLUMN_WIDTH = 56;

const ROW_HEIGHT_VARIABLE = { compact: "--size-row-compact", comfortable: "--size-row-comfortable" };

export const legacyColumn = (column, sort, onSort) => ({
  ...column,
  id: column.id ?? column.key,
  key: column.isKey ?? column.primary,
  wrap: column.wrap ?? column.primary,
  render: column.render ?? ((row) => row[column.key]),
  sortDir: sort && sort.key === (column.id ?? column.key) ? sort.direction : column.sortDir,
  onHeaderClick: column.sortable && onSort ? () => onSort(column.key) : undefined,
});

export const withPinning = (columns, selectable) => {
  let left = selectable ? CHECK_WIDTH : 0;
  const lastPinned = columns.filter((column) => column.pinned).at(-1);
  return columns.map((column) => {
    if (!column.pinned) return column;
    const placed = { ...column, left, edge: column === lastPinned };
    left += column.width ?? 0;
    return placed;
  });
};

export const rowHeightOf = (density) =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue(ROW_HEIGHT_VARIABLE[density])) || 36;

export const contentWidth = (cell) => {
  const range = document.createRange();
  range.selectNodeContents(cell);
  const width = range.getBoundingClientRect().width;
  range.detach?.();
  return width;
};
