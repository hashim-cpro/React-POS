import TwoLineRow from "./TwoLineRow";

const cellsFor = (columns, slot, row) => columns.filter((column) => column.phone === slot).map((column) => column.render(row));

export default function DataTablePhoneList({ columns, rows, rowKey, emptyMessage, onRowClick }) {
  return (
    <ul className="md:hidden">
      {rows.map((row) => (
        <TwoLineRow
          key={rowKey(row)}
          title={cellsFor(columns, "title", row)}
          figure={cellsFor(columns, "figure", row)}
          meta={columns
            .filter((column) => column.phone === "meta")
            .map((column) => <span key={column.id} className="mr-3 inline-flex items-center">{column.render(row)}</span>)}
          onClick={onRowClick && (() => onRowClick(row))}
        />
      ))}
      {!rows.length && <li className="px-4 py-10 text-center font-sans text-body-sm text-text-muted">{emptyMessage}</li>}
    </ul>
  );
}
