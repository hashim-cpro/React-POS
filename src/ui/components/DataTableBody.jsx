import StateMessage from "./StateMessage";
import TableBodyRow from "./TableBodyRow";
import TableGroupRow from "./TableGroupRow";
import TableMessageRow from "./TableMessageRow";
import TableSkeletonRows from "./TableSkeletonRows";

export default function DataTableBody({
  columns,
  density,
  status,
  span,
  emptyState,
  message,
  emptyMessage,
  leadRows,
  windowed,
  visible,
  rowKey,
  selection,
  hasTrailing,
  rowAction,
  rowTone,
  cursorKey,
  cursorGroup,
  collapsed,
  onToggleGroup,
  onRowClick,
  onRowDoubleClick,
  onRowContextMenu,
}) {
  const selectable = Boolean(selection);
  const ready = status === "ready";
  const trailingFor = (row) => (hasTrailing ? rowAction?.(row) ?? null : undefined);

  return (
    <tbody>
      {status === "loading" && <TableSkeletonRows columns={columns} density={density} selectable={selectable} trailing={hasTrailing} />}
      {emptyState && <TableMessageRow span={span}>{message ?? <StateMessage title={emptyMessage} />}</TableMessageRow>}
      {ready &&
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
            trailing={trailingFor(row)}
          />
        ))}
      {ready && windowed.before > 0 && <tr aria-hidden="true" style={{ height: windowed.before }} />}
      {ready &&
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
              trailing={trailingFor(item.row)}
              onClick={onRowClick}
              onDoubleClick={onRowDoubleClick}
              onContextMenu={onRowContextMenu}
              onToggle={selection?.onToggle}
            />
          )
        )}
      {ready && windowed.after > 0 && <tr aria-hidden="true" style={{ height: windowed.after }} />}
    </tbody>
  );
}
