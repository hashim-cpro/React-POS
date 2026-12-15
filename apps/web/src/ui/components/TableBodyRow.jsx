import { memo } from "react";
import cx from "../../lib/cx";
import Checkbox from "./Checkbox";
import { CHECK_WIDTH, cellShadow, densityCells, flowingBackground, pinnedBackground, rowTones } from "./tableStyles";

const position = (index, count) => {
  if (index === 0) return "first";
  return index === count - 1 ? "last" : "middle";
};

const cellTone = (column) => {
  if (column.numeric) return "text-right font-sans font-medium tabular-nums text-text";
  return column.key ? "font-bold text-text" : "text-text-secondary";
};

function TableBodyRow({ row, rowId, columns, density, selectable, selected, cursor, tone = "default", trailing, onClick, onDoubleClick, onContextMenu, onToggle }) {
  const cellCount = columns.length + (selectable ? 1 : 0) + (trailing !== undefined ? 1 : 0);
  const pinnedCell = (pinned, index, edge) =>
    cx(
      pinned ? cx("sticky z-[2]", pinnedBackground(selected)) : flowingBackground(selected),
      cellShadow({ cursor, position: position(index, cellCount), edge })
    );
  return (
    <tr
      data-row={rowId}
      aria-selected={selectable ? selected : undefined}
      onClick={onClick && ((event) => onClick(row, event))}
      onDoubleClick={onDoubleClick && (() => onDoubleClick(row))}
      onContextMenu={onContextMenu && ((event) => onContextMenu(row, event))}
      className={cx("group/row", onClick && "cursor-pointer")}
    >
      {selectable && (
        <td
          style={{ left: 0, width: CHECK_WIDTH }}
          className={cx("border-t pl-3 pr-0", densityCells[density], rowTones[tone], pinnedCell(true, 0, false))}
        >
          {onToggle && <Checkbox checked={selected} label="Select row" onToggle={(event) => onToggle(row, event)} />}
        </td>
      )}
      {columns.map((column, index) => (
        <td
          key={column.id}
          data-col={column.id}
          style={column.left !== undefined ? { left: column.left } : undefined}
          className={cx(
            "border-t font-text",
            densityCells[density],
            column.wrap ? "whitespace-normal" : "overflow-hidden text-ellipsis whitespace-nowrap",
            cellTone(column),
            column.fresh && "!bg-accent-ghost",
            pinnedCell(column.left !== undefined, index + (selectable ? 1 : 0), column.edge),
            rowTones[tone],
            column.className
          )}
        >
          {column.render(row)}
        </td>
      ))}
      {trailing !== undefined && (
        <td className={cx("border-t px-1.5 text-right text-text-muted", densityCells[density], pinnedCell(false, cellCount - 1, false), rowTones[tone])}>{trailing}</td>
      )}
    </tr>
  );
}

export default memo(TableBodyRow);
