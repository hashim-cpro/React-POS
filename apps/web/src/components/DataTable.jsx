import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import usePointerDrag from "../hooks/usePointerDrag";
import useWindowedItems from "../hooks/useWindowedItems";
import cx from "../lib/cx";
import Checkbox from "./Checkbox";
import TableBodyRow from "./TableBodyRow";
import TableGroupRow from "./TableGroupRow";
import TableHeaderCell from "./TableHeaderCell";
import TableMessageRow from "./TableMessageRow";
import StateMessage from "./StateMessage";
import TableSkeletonRows from "./TableSkeletonRows";
import TwoLineRow from "./TwoLineRow";
import { CHECK_WIDTH, GROUP_ROW_HEIGHT, densityHeads } from "./tableStyles";

const MIN_WIDTH = 56;
const FOOTER_HEIGHT = 44;
const ROW_HEIGHT_VARIABLE = { compact: "--size-row-compact", comfortable: "--size-row-comfortable" };

const legacyColumn = (column, sort, onSort) => ({
  ...column,
  id: column.id ?? column.key,
  key: column.isKey ?? column.primary,
  wrap: column.wrap ?? column.primary,
  render: column.render ?? ((row) => row[column.key]),
  sortDir: sort && sort.key === (column.id ?? column.key) ? sort.direction : column.sortDir,
  onHeaderClick: column.sortable && onSort ? () => onSort(column.key) : undefined,
});

const withPinning = (columns, selectable) => {
  let left = selectable ? CHECK_WIDTH : 0;
  const lastPinned = columns.filter((column) => column.pinned).at(-1);
  return columns.map((column) => {
    if (!column.pinned) return column;
    const placed = { ...column, left, edge: column === lastPinned };
    left += column.width ?? 0;
    return placed;
  });
};

const rowHeightOf = (density) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(ROW_HEIGHT_VARIABLE[density])) || 36;

const contentWidth = (cell) => {
  const range = document.createRange();
  range.selectNodeContents(cell);
  const width = range.getBoundingClientRect().width;
  range.detach?.();
  return width;
};

const DataTable = forwardRef(function DataTable(
  {
    columns: inputColumns,
    rows,
    rowKey = (row) => row.id,
    groups,
    collapsed,
    onToggleGroup,
    density = "comfortable",
    selection,
    cursorKey,
    cursorGroup,
    onRowClick,
    onRowDoubleClick,
    onRowContextMenu,
    rowTone,
    rowAction,
    leadRows = [],
    footer,
    status = "ready",
    message,
    emptyMessage = "Nothing here yet",
    onHeaderClick,
    onColumnResize,
    onColumnMove,
    onAddColumn,
    addOpen = false,
    sort,
    onSort,
    fill = false,
    label,
    scrollProps,
    footbar,
    overlay,
    className,
  },
  ref
) {
  const scrollRef = useRef(null);
  const tableRef = useRef(null);
  const [liveWidths, setLiveWidths] = useState({});
  const [dropX, setDropX] = useState(null);
  const dropIndex = useRef(null);
  useImperativeHandle(ref, () => scrollRef.current, []);

  const selectable = Boolean(selection);
  const normalized = useMemo(
    () => inputColumns.map((column) => legacyColumn({ ...column, width: liveWidths[column.id ?? column.key] ?? column.width }, sort, onSort)),
    [inputColumns, liveWidths, sort, onSort]
  );
  const columns = useMemo(() => withPinning(normalized, selectable), [normalized, selectable]);
  const fixedLayout = columns.some((column) => column.width);
  const hasTrailing = Boolean(onAddColumn || rowAction);
  const span = columns.length + (selectable ? 1 : 0) + (hasTrailing ? 1 : 0);
  const minWidth = columns.reduce((total, column) => total + (column.width ?? 0), (selectable ? CHECK_WIDTH : 0) + (hasTrailing ? 40 : 0));
  const phoneColumns = !fill && columns.some((column) => column.phone);

  const items = useMemo(() => {
    if (!groups) return rows.map((row) => ({ type: "row", row, id: rowKey(row) }));
    return groups.flatMap((group) => [
      { type: "group", group, id: `group:${group.key}` },
      ...(collapsed?.has(group.key) ? [] : group.rows.map((row) => ({ type: "row", row, id: rowKey(row) }))),
    ]);
  }, [groups, rows, collapsed, rowKey]);

  const rowHeight = useMemo(() => rowHeightOf(density), [density]);
  const heightOf = useCallback((item) => (item.type === "group" ? GROUP_ROW_HEIGHT : rowHeight), [rowHeight]);
  const windowed = useWindowedItems(scrollRef, items, heightOf, fill && status === "ready");

  useEffect(() => {
    const element = scrollRef.current;
    const target = cursorGroup !== undefined ? `group:${cursorGroup}` : cursorKey;
    const index = items.findIndex((item) => item.id === target);
    if (!element || index === -1 || !fill) return;
    const header = element.querySelector("thead")?.offsetHeight ?? 0;
    const top = windowed.offsets[index];
    const bottom = windowed.offsets[index + 1];
    const footerSpace = footer ? FOOTER_HEIGHT : 0;
    if (top < element.scrollTop) element.scrollTop = top;
    else if (bottom + header + footerSpace > element.scrollTop + element.clientHeight) element.scrollTop = bottom + header + footerSpace - element.clientHeight;
  }, [cursorKey, cursorGroup, items, windowed.offsets, fill, footer]);

  const resize = usePointerDrag({
    onMove: (payload, _, delta) => setLiveWidths((current) => ({ ...current, [payload.id]: Math.max(MIN_WIDTH, payload.width + delta.x) })),
    onEnd: (payload) => {
      setLiveWidths((current) => {
        const width = current[payload.id];
        if (width) onColumnResize(payload.column, width);
        return {};
      });
    },
  });

  const movable = columns.filter((column) => !column.pinned);
  const move = usePointerDrag({
    onMove: (column, event) => {
      const heads = [...tableRef.current.querySelectorAll("thead th[data-col]")].filter((head) => movable.some((entry) => entry.id === head.dataset.col && entry.id !== column.id));
      const scrollBox = scrollRef.current.getBoundingClientRect();
      const before = heads.find((head) => {
        const rect = head.getBoundingClientRect();
        return event.clientX < rect.left + rect.width / 2;
      });
      const pinnedCount = columns.filter((entry) => entry.pinned && entry.id !== column.id).length;
      const lastRect = heads.at(-1)?.getBoundingClientRect();
      const x = before ? before.getBoundingClientRect().left : lastRect ? lastRect.right : event.clientX;
      dropIndex.current = pinnedCount + (before ? heads.indexOf(before) : heads.length);
      setDropX(x - scrollBox.left + scrollRef.current.scrollLeft);
    },
    onEnd: (column) => {
      setDropX(null);
      if (dropIndex.current !== null) onColumnMove(column, dropIndex.current);
      dropIndex.current = null;
    },
  });

  const fit = (column) => {
    const cells = [...tableRef.current.querySelectorAll(`[data-col="${CSS.escape(column.id)}"]`)];
    const padding = density === "compact" ? 24 : 32;
    const widest = Math.max(...cells.map((cell) => contentWidth(cell.tagName === "TH" ? cell.firstElementChild : cell)));
    onColumnResize(column, Math.max(MIN_WIDTH, Math.ceil(widest + padding + 4)));
  };

  const headerClick = (column) => (event) => {
    if (move.consumeClick()) return;
    if (column.onHeaderClick) column.onHeaderClick(event);
    else onHeaderClick(column, event.currentTarget);
  };

  const allState = selection?.allState ?? "none";
  const visible = items.slice(windowed.start, windowed.end);
  const emptyState = status === "error" || (status === "ready" && !items.length);

  return (
    <div
      className={cx(
        "relative overflow-hidden rounded-lg border bg-surface shadow-card contrast:border-border",
        fill && "flex min-h-0 flex-1 flex-col",
        className
      )}
    >
      <div
        ref={scrollRef}
        aria-label={label}
        className={cx("relative overflow-auto overscroll-x-contain focus-visible:outline-none", fill && "min-h-0 flex-1", phoneColumns && "max-md:hidden")}
        {...scrollProps}
      >
        <table
          ref={tableRef}
          className="w-full border-separate border-spacing-0"
          style={fixedLayout ? { tableLayout: "fixed", minWidth } : undefined}
        >
          {fixedLayout && (
            <colgroup>
              {selectable && <col style={{ width: CHECK_WIDTH }} />}
              {columns.map((column) => (
                <col key={column.id} style={{ width: column.width }} />
              ))}
              {hasTrailing && <col style={rowAction && !onAddColumn ? { width: 40 } : undefined} />}
            </colgroup>
          )}
          <thead>
            <tr>
              {selectable && (
                <th scope="col" style={{ left: 0 }} className={cx("sticky top-0 z-[3] border-b bg-surface-sunken py-2.5 pl-3 pr-0 text-left", densityHeads[density])}>
                  <Checkbox checked={allState === "all"} mixed={allState === "some"} label="Select all rows" onToggle={selection.onToggleAll} />
                </th>
              )}
              {columns.map((column) => (
                <TableHeaderCell
                  key={column.id}
                  column={column}
                  density={density}
                  dragging={move.dragging?.id === column.id}
                  onClick={column.onHeaderClick || onHeaderClick ? headerClick(column) : undefined}
                  onPointerDown={onColumnMove && !column.pinned ? (event) => move.onPointerDown(event, column) : undefined}
                  onResizeStart={onColumnResize ? (event) => resize.onPointerDown(event, { id: column.id, column, width: column.width ?? 120 }) : undefined}
                  onFit={() => fit(column)}
                />
              ))}
              {hasTrailing && (
                <th scope="col" className={cx("sticky top-0 z-[1] border-b bg-surface-sunken px-1.5 py-2.5 text-center text-text-muted", addOpen && "bg-accent-ghost text-text")}>
                  {onAddColumn && (
                    <button
                      type="button"
                      aria-label="Add column"
                      aria-expanded={addOpen}
                      onClick={(event) => onAddColumn(event.currentTarget)}
                      className="inline-flex h-6 w-7 items-center justify-center rounded-sm align-middle hover:bg-accent-ghost hover:text-text"
                    >
                      <PlusIcon className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {status === "loading" && <TableSkeletonRows columns={columns} density={density} selectable={selectable} trailing={hasTrailing} />}
            {emptyState && <TableMessageRow span={span}>{message ?? <StateMessage title={emptyMessage} />}</TableMessageRow>}
            {status === "ready" &&
              leadRows.map((row) => (
                <TableBodyRow
                  key={rowKey(row)}
                  row={row}
                  rowId={rowKey(row)}
                  columns={columns}
                  density={density}
                  selectable={selectable}
                  selected={false}
                  cursor={false}
                  tone="upcoming"
                  trailing={hasTrailing ? rowAction?.(row) ?? null : undefined}
                />
              ))}
            {status === "ready" && windowed.before > 0 && <tr aria-hidden="true" style={{ height: windowed.before }} />}
            {status === "ready" &&
              visible.map((item) =>
                item.type === "group" ? (
                  <TableGroupRow
                    key={item.id}
                    group={item.group}
                    span={item.group.cells.length ? (selectable ? 2 : 1) : span}
                    trailingSpan={item.group.cells.length ? span - (selectable ? 2 : 1) - item.group.cells.length : 0}
                    collapsed={collapsed?.has(item.group.key)}
                    cursor={cursorGroup === item.group.key}
                    onToggle={onToggleGroup}
                  />
                ) : (
                  <TableBodyRow
                    key={item.id}
                    row={item.row}
                    rowId={item.id}
                    columns={columns}
                    density={density}
                    selectable={selectable}
                    selected={selection?.selected.has(item.id) ?? false}
                    cursor={cursorKey === item.id && cursorGroup === undefined}
                    tone={rowTone?.(item.row)}
                    trailing={hasTrailing ? rowAction?.(item.row) ?? null : undefined}
                    onClick={onRowClick}
                    onDoubleClick={onRowDoubleClick}
                    onContextMenu={onRowContextMenu}
                    onToggle={selection?.onToggle}
                  />
                )
              )}
            {status === "ready" && windowed.after > 0 && <tr aria-hidden="true" style={{ height: windowed.after }} />}
          </tbody>
          {footer && (
            <tfoot>
              <tr>
                {selectable && <td style={{ left: 0 }} className="sticky bottom-0 z-[3] h-11 border-t border-border-strong bg-surface-sunken" />}
                {columns.map((column, index) => (
                  <td
                    key={column.id}
                    style={column.left !== undefined ? { left: column.left } : undefined}
                    className={cx(
                      "sticky bottom-0 h-11 overflow-hidden text-ellipsis whitespace-nowrap border-t border-border-strong bg-surface-sunken font-sans text-label-sm font-semibold text-text",
                      densityHeads[density],
                      column.left !== undefined ? "z-[3]" : "z-[1]",
                      column.numeric && "text-right tabular-nums",
                      column.edge && "shadow-[1px_0_0_var(--border-strong)]",
                      column.fresh && "![background:linear-gradient(var(--accent-ghost),var(--accent-ghost)),var(--surface-sunken)]"
                    )}
                  >
                    {index === 0 ? footer.label : footer.cells?.[column.id]}
                  </td>
                ))}
                {hasTrailing && <td className="sticky bottom-0 z-[1] h-11 border-t border-border-strong bg-surface-sunken" />}
              </tr>
            </tfoot>
          )}
        </table>
        {dropX !== null && <span className="pointer-events-none absolute bottom-0 top-0 z-[5] w-0.5 bg-accent" style={{ left: dropX - 1 }} aria-hidden="true" />}
      </div>
      {phoneColumns && (
        <ul className="md:hidden">
          {rows.map((row) => (
            <TwoLineRow
              key={rowKey(row)}
              title={columns.filter((column) => column.phone === "title").map((column) => column.render(row))}
              figure={columns.filter((column) => column.phone === "figure").map((column) => column.render(row))}
              meta={columns
                .filter((column) => column.phone === "meta")
                .map((column) => <span key={column.id} className="mr-3 inline-flex items-center">{column.render(row)}</span>)}
              onClick={onRowClick && (() => onRowClick(row))}
            />
          ))}
          {!rows.length && <li className="px-4 py-10 text-center font-sans text-body-sm text-text-muted">{emptyMessage}</li>}
        </ul>
      )}
      {footbar}
      {overlay}
    </div>
  );
});

export default DataTable;
