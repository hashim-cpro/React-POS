import cx from "../../lib/cx";
import { densityHeads } from "./tableStyles";

const headerLayer = (column, dragging) => {
  if (dragging) return "z-[4]";
  return column.left !== undefined ? "z-[3]" : "z-[1]";
};

const sortArrows = { asc: "↑", desc: "↓" };

export default function TableHeaderCell({ column, density, dragging, onClick, onPointerDown, onResizeStart, onFit }) {
  const interactive = Boolean(onClick);
  const sorted = Boolean(column.sortDir);
  return (
    <th
      scope="col"
      data-col={column.id}
      aria-sort={sorted ? (column.sortDir === "asc" ? "ascending" : "descending") : undefined}
      style={column.left !== undefined ? { left: column.left } : undefined}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onKeyDown={interactive ? (event) => (event.key === "Enter" || event.key === " ") && onClick(event) : undefined}
      tabIndex={interactive ? 0 : undefined}
      className={cx(
        "group/th sticky top-0 whitespace-nowrap border-b bg-surface-sunken py-2.5 font-sans text-overline uppercase transition-[color,transform] duration-fast focus-visible:-outline-offset-2",
        densityHeads[density],
        column.numeric ? "text-right" : "text-left",
        headerLayer(column, dragging),
        column.edge && "shadow-[1px_0_0_var(--border-strong)]",
        interactive && "cursor-pointer select-none hover:text-text",
        sorted || column.open ? "text-text" : "text-text-muted",
        column.open && "![background:linear-gradient(var(--accent-ghost),var(--accent-ghost)),var(--surface-sunken)] shadow-[inset_0_-2px_0_var(--accent)]",
        column.fresh && "!bg-accent-ghost !text-accent-text",
        dragging && "-translate-y-0.5 !bg-surface-raised text-text shadow-[var(--shadow-popover),inset_0_0_0_1px_var(--accent)]"
      )}
    >
      <span className="relative inline-flex max-w-full items-center">
        <span className="truncate">{column.header}</span>
        {sorted && <span className="mx-1 font-bold text-accent-text">{sortArrows[column.sortDir]}</span>}
        {interactive && !sorted && (
          <span
            aria-hidden="true"
            className={cx(
              "mx-1.5 inline-block h-0 w-0 border-x-4 border-t-4 border-x-transparent border-t-current transition-opacity duration-fast",
              column.open ? "opacity-70" : "opacity-0 group-hover/th:opacity-70"
            )}
          />
        )}
      </span>
      {onResizeStart && (
        <span
          role="separator"
          aria-orientation="vertical"
          aria-label={`Resize ${column.header}`}
          onPointerDown={(event) => {
            event.stopPropagation();
            onResizeStart(event);
          }}
          onClick={(event) => event.stopPropagation()}
          onDoubleClick={(event) => {
            event.stopPropagation();
            onFit();
          }}
          className="group/resize absolute -right-1 bottom-0 top-0 z-[2] w-2 cursor-col-resize"
        >
          <span className="absolute bottom-1.5 left-[3px] top-1.5 w-[3px] rounded-sm bg-accent opacity-0 transition-opacity duration-fast group-hover/resize:opacity-100" />
        </span>
      )}
    </th>
  );
}
