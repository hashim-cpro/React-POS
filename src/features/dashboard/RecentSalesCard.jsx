import { useSelector } from "react-redux";
import Card from "../../components/Card";
import DataTable from "../../components/DataTable";
import { formatCurrency, formatDateTime } from "../../lib/format";
import { sumBy } from "../../lib/math";
import { selectRecentSales } from "../sales/salesSlice";

const columns = [
  { key: "date", header: "Date", render: (sale) => formatDateTime(sale.date) },
  { key: "id", header: "Receipt #", render: (sale) => `#${sale.id}` },
  { key: "items", header: "Items", render: (sale) => sumBy(sale.items ?? [], (item) => item.quantity) },
  { key: "total", header: "Total", align: "right", render: (sale) => formatCurrency(sale.total) },
];

export default function RecentSalesCard() {
  const sales = useSelector(selectRecentSales);
  return (
    <Card title="Recent Sales" flush>
      <DataTable columns={columns} rows={sales} emptyMessage="No sales recorded yet" />
    </Card>
  );
}
