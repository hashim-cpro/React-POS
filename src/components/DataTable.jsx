import cx from "../lib/cx";
import SortArrow from "./SortArrow";

const alignments = { left: "text-left", right: "text-right" };

const sizes = {
  regular: { header: "px-6 py-3", label: "uppercase tracking-wider", cell: "px-6 py-4" },
  compact: { header: "px-4 py-3", label: "uppercase", cell: "px-4 py-3" },
};

export default function DataTable({
  columns,
  rows,
  size = "regular",
  bodyClassName = "bg-bg-secondary",
  hoverRows = false,
  sort,
  onSort,
  emptyMessage,
  emptyClassName,
}) {
  const styles = sizes[size];

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-border-color">
        <thead className="bg-bg-tertiary">
          <tr>
            {columns.map(({ key, header, align = "left", sortable }) => (
              <th
                key={key}
                className={cx(
                  styles.header,
                  alignments[align],
                  "text-xs font-medium text-text-secondary",
                  styles.label,
                  sortable && "cursor-pointer"
                )}
                onClick={sortable ? () => onSort(key) : undefined}
              >
                {sortable ? (
                  <div className="flex items-center">
                    {header}
                    {sort.key === key && <SortArrow direction={sort.direction} />}
                  </div>
                ) : (
                  header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={cx(bodyClassName, "divide-y divide-border-color")}>
          {rows.map((row) => (
            <tr key={row.id} className={hoverRows ? "hover:bg-bg-tertiary" : undefined}>
              {columns.map(({ key, render, className }) => (
                <td key={key} className={cx(styles.cell, className)}>
                  {render ? render(row) : row[key]}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && emptyMessage && (
            <tr>
              <td colSpan={columns.length} className={cx(styles.cell, "text-center", emptyClassName, "text-text-secondary")}>
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
