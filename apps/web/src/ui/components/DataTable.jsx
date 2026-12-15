import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import useWindowedItems from "../hooks/useWindowedItems";
import cx from "../../lib/cx";
import DataTableBody from "./DataTableBody";
import DataTableFoot from "./DataTableFoot";
import DataTableHead from "./DataTableHead";
import DataTablePhoneList from "./DataTablePhoneList";
import { legacyColumn, rowHeightOf, withPinning } from "./dataTableColumns";
import { CHECK_WIDTH, GROUP_ROW_HEIGHT } from "./tableStyles";
import useColumnDrag from "./useColumnDrag";

const FOOTER_HEIGHT = 44;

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

  const drag = useColumnDrag({ columns, density, scrollRef, tableRef, setLiveWidths, onColumnResize, onColumnMove });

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
          <DataTableHead
            columns={columns}
            density={density}
            selection={selection}
            hasTrailing={hasTrailing}
            addOpen={addOpen}
            onAddColumn={onAddColumn}
            onHeaderClick={onHeaderClick}
            onColumnMove={onColumnMove}
            onColumnResize={onColumnResize}
            drag={drag}
          />
          <DataTableBody
            columns={columns}
            density={density}
            status={status}
            span={span}
            emptyState={emptyState}
            message={message}
            emptyMessage={emptyMessage}
            leadRows={leadRows}
            windowed={windowed}
            visible={visible}
            rowKey={rowKey}
            selection={selection}
            hasTrailing={hasTrailing}
            rowAction={rowAction}
            rowTone={rowTone}
            cursorKey={cursorKey}
            cursorGroup={cursorGroup}
            collapsed={collapsed}
            onToggleGroup={onToggleGroup}
            onRowClick={onRowClick}
            onRowDoubleClick={onRowDoubleClick}
            onRowContextMenu={onRowContextMenu}
          />
          {footer && <DataTableFoot columns={columns} density={density} footer={footer} selectable={selectable} hasTrailing={hasTrailing} />}
        </table>
        {drag.dropX !== null && <span className="pointer-events-none absolute bottom-0 top-0 z-[5] w-0.5 bg-accent" style={{ left: drag.dropX - 1 }} aria-hidden="true" />}
      </div>
      {phoneColumns && <DataTablePhoneList columns={columns} rows={rows} rowKey={rowKey} emptyMessage={emptyMessage} onRowClick={onRowClick} />}
      {footbar}
      {overlay}
    </div>
  );
});

export default DataTable;
