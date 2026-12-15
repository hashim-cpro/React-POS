import { PlusIcon } from "@heroicons/react/24/outline";
import cx from "../../lib/cx";
import Checkbox from "./Checkbox";
import TableHeaderCell from "./TableHeaderCell";
import { densityHeads } from "./tableStyles";

export default function DataTableHead({ columns, density, selection, hasTrailing, addOpen, onAddColumn, onHeaderClick, onColumnMove, onColumnResize, drag }) {
  const allState = selection?.allState ?? "none";

  const headerClick = (column) => (event) => {
    if (drag.move.consumeClick()) return;
    if (column.onHeaderClick) column.onHeaderClick(event);
    else onHeaderClick(column, event.currentTarget);
  };

  return (
    <thead>
      <tr>
        {selection && (
          <th scope="col" style={{ left: 0 }} className={cx("sticky top-0 z-[3] border-b bg-surface-sunken py-2.5 pl-3 pr-0 text-left", densityHeads[density])}>
            <Checkbox checked={allState === "all"} mixed={allState === "some"} label="Select all rows" onToggle={selection.onToggleAll} />
          </th>
        )}
        {columns.map((column) => (
          <TableHeaderCell
            key={column.id}
            column={column}
            density={density}
            dragging={drag.move.dragging?.id === column.id}
            onClick={column.onHeaderClick || onHeaderClick ? headerClick(column) : undefined}
            onPointerDown={onColumnMove && !column.pinned ? (event) => drag.move.onPointerDown(event, column) : undefined}
            onResizeStart={onColumnResize ? (event) => drag.resize.onPointerDown(event, { id: column.id, column, width: column.width ?? 120 }) : undefined}
            onFit={() => drag.fit(column)}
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
  );
}
