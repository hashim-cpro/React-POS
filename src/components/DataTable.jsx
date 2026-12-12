import cx from "../lib/cx";
import EmptyState from "./EmptyState";
import SortIndicator from "./SortIndicator";

const alignments = { left: "text-left", right: "text-right", center: "text-center" };

export default function DataTable({ columns, rows, rowKey = "id", sort, onSort, onRowClick, emptyMessage }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-border text-sm">
        <thead className="bg-surface-muted text-xs uppercase tracking-wider text-content-muted">
          <tr>
            {columns.map(({ key, header, align = "left", sortable = true }) => (
              <th key={key} scope="col" className={cx("whitespace-nowrap px-4 py-3 font-medium", alignments[align])}>
                {onSort && sortable ? (
                  <button
                    type="button"
                    onClick={() => onSort(key)}
                    className="inline-flex items-center gap-1 uppercase hover:text-content"
                  >
                    {header}
                    <SortIndicator active={sort?.key === key} direction={sort?.direction} />
                  </button>
                ) : (
                  header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr
              key={row[rowKey]}
              onClick={onRowClick && (() => onRowClick(row))}
              className={cx("hover:bg-surface-muted", onRowClick && "cursor-pointer")}
            >
              {columns.map(({ key, render, align = "left" }) => (
                <td key={key} className={cx("whitespace-nowrap px-4 py-3", alignments[align])}>
                  {render ? render(row) : row[key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && emptyMessage && <EmptyState>{emptyMessage}</EmptyState>}
    </div>
  );
}
