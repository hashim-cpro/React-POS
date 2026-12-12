import cx from "../lib/cx";
import EmptyState from "./EmptyState";
import SortArrow from "./SortArrow";

const visibility = {
  lg: "hidden lg:table-cell",
  xl: "hidden xl:table-cell",
};

const densities = {
  comfortable: "h-row-comfortable text-table",
  compact: "h-row-compact text-table-sm",
};

const cellTone = ({ primary, numeric }) => {
  if (primary) return "min-w-[180px] whitespace-normal font-bold text-text";
  if (numeric) return "whitespace-nowrap text-right font-sans font-medium tabular-nums text-text";
  return "whitespace-nowrap text-text-secondary";
};

const renderCell = (column, row) => (column.render ? column.render(row) : row[column.key]);

const renderPhoneCell = (column, row) => (column.phoneRender ? column.phoneRender(row) : renderCell(column, row));

const activate = (onRowClick, row) => (event) => {
  if (event.key === "Enter") onRowClick(row);
};

function HeaderCell({ column, sort, onSort }) {
  const { header, numeric, sortable, key, showFrom } = column;
  return (
    <th
      scope="col"
      aria-sort={sort?.key === key ? (sort.direction === "asc" ? "ascending" : "descending") : undefined}
      className={cx(
        "whitespace-nowrap border-b bg-surface-sunken px-4 py-2.5 font-sans text-overline uppercase text-text-muted",
        numeric ? "text-right" : "text-left",
        visibility[showFrom]
      )}
    >
      {sortable ? (
        <button type="button" className={cx("inline-flex items-center gap-1 uppercase", numeric && "flex-row-reverse")} onClick={() => onSort(key)}>
          {header}
          {sort.key === key && <SortArrow direction={sort.direction} />}
        </button>
      ) : (
        header
      )}
    </th>
  );
}

function PhoneRow({ columns, row, onRowClick }) {
  const title = columns.find((column) => column.phone === "title");
  const figure = columns.find((column) => column.phone === "figure");
  const meta = columns.filter((column) => column.phone === "meta");
  return (
    <li
      tabIndex={onRowClick ? 0 : undefined}
      onClick={onRowClick && (() => onRowClick(row))}
      onKeyDown={onRowClick && activate(onRowClick, row)}
      className={cx("flex flex-col gap-1 border-t px-4 py-3 first:border-t-0", onRowClick && "cursor-pointer active:bg-accent-ghost")}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 font-text text-product text-text">{title && renderPhoneCell(title, row)}</div>
        {figure && <div className="shrink-0 font-sans text-cart text-text">{renderPhoneCell(figure, row)}</div>}
      </div>
      {meta.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-caption text-text-muted">
          {meta.map((column) => (
            <span key={column.key}>{renderPhoneCell(column, row)}</span>
          ))}
        </div>
      )}
    </li>
  );
}

export default function DataTable({ columns, rows, sort, onSort, onRowClick, density = "comfortable", emptyMessage = "Nothing here yet", className }) {
  return (
    <div className={cx("overflow-x-auto rounded-lg border bg-surface shadow-card contrast:border-border", className)}>
      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr>
            {columns.map((column) => (
              <HeaderCell key={column.key} column={column} sort={sort} onSort={onSort} />
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick && (() => onRowClick(row))}
              onKeyDown={onRowClick && activate(onRowClick, row)}
              className={cx("transition-colors duration-instant hover:bg-accent-ghost focus-visible:-outline-offset-2", onRowClick && "cursor-pointer")}
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cx(
                    "border-t px-4 py-1.5 font-text",
                    densities[density],
                    cellTone(column),
                    visibility[column.showFrom],
                    column.className
                  )}
                >
                  {renderCell(column, row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="md:hidden">
        {rows.map((row) => (
          <PhoneRow key={row.id} columns={columns} row={row} onRowClick={onRowClick} />
        ))}
      </ul>
      {rows.length === 0 && <EmptyState className={cx("md:border-t")}>{emptyMessage}</EmptyState>}
    </div>
  );
}
