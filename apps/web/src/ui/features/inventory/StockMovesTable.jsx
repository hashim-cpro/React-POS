import { useSelector } from "react-redux";
import DataTable from "../../components/DataTable";
import { formatDateTime } from "../../../lib/format";
import { selectStockMoves } from "./inventorySlice";
import ProductName from "./ProductName";

const signed = (delta) => (delta > 0 ? `+${delta}` : `−${Math.abs(delta)}`);

const columns = [
  { key: "date", header: "When", width: 160, phone: "meta", render: (move) => formatDateTime(move.date) },
  { key: "name", header: "Product", primary: true, phone: "title", render: (move) => <ProductName name={move.name} lines={1} /> },
  { key: "reason", header: "Reason", width: 180, phone: "meta" },
  { key: "before", header: "Before", numeric: true, width: 96 },
  { key: "delta", header: "Change", numeric: true, width: 96, phone: "figure", render: (move) => <span className={move.delta < 0 ? "text-danger-text" : undefined}>{signed(move.delta)}</span> },
  { key: "after", header: "After", numeric: true, width: 96, render: (move) => move.before + move.delta },
];

export default function StockMovesTable() {
  const moves = useSelector(selectStockMoves);
  return <DataTable columns={columns} rows={moves} density="compact" emptyMessage="Stock changes with their reasons show up here." />;
}
