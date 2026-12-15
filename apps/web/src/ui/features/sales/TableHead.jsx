import cx from "../../../lib/cx";

const ALIGN = { left: "text-left", right: "text-right" };

export default function TableHead({ columns }) {
  return (
    <thead className="sticky top-0 z-[1]">
      <tr>
        {columns.map((column) => (
          <th
            key={column.key ?? column.label}
            scope="col"
            className={cx("whitespace-nowrap border-b bg-surface-sunken px-3 py-2.5 font-sans text-overline uppercase text-text-muted", ALIGN[column.align ?? "left"], column.className)}
          >
            {column.hidden ? <span className="sr-only">{column.label}</span> : column.label}
          </th>
        ))}
      </tr>
    </thead>
  );
}
