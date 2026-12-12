import { useSelector } from "react-redux";
import Card from "../../components/Card";
import CardBody from "../../components/CardBody";
import CardHeader from "../../components/CardHeader";
import CardTitle from "../../components/CardTitle";
import DataTable from "../../components/DataTable";
import { formatDateTime, formatMoney } from "../../lib/format";
import { sumBy } from "../../lib/math";
import { selectRecentSales } from "../sales/salesSlice";

const SECONDARY = "whitespace-nowrap text-sm text-text-secondary";
const PRIMARY = "whitespace-nowrap text-sm text-text-primary";

const columns = [
  { key: "date", header: "Date", className: SECONDARY, render: (sale) => formatDateTime(sale.date) },
  { key: "id", header: "Receipt #", className: PRIMARY, render: (sale) => `#${sale.id}` },
  { key: "items", header: "Items", className: SECONDARY, render: (sale) => sumBy(sale.items ?? [], (item) => item?.quantity) },
  { key: "total", header: "Total", className: PRIMARY, render: (sale) => formatMoney(sale.total || 0) },
];

export default function RecentSalesCard() {
  const sales = useSelector(selectRecentSales);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Sales</CardTitle>
      </CardHeader>
      <CardBody>
        <DataTable columns={columns} rows={sales} emptyMessage="No sales recorded yet" emptyClassName="text-sm" />
      </CardBody>
    </Card>
  );
}
