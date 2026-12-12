import { useSelector } from "react-redux";
import Card from "../../components/Card";
import CardHeader from "../../components/CardHeader";
import DataTable from "../../components/DataTable";
import { formatAmount, formatDateTime } from "../../lib/format";
import { sumBy, unique } from "../../lib/math";
import { paymentMethodLabel } from "../sales/paymentMethods";
import { selectRecentSales } from "../sales/salesSlice";

const columns = [
  { key: "date", header: "When", phone: "meta", render: (sale) => formatDateTime(sale.date) },
  { key: "id", header: "Receipt", primary: true, phone: "title", render: (sale) => `#${sale.id.split("_").pop()}` },
  { key: "items", header: "Items", numeric: true, phone: "meta", render: (sale) => sumBy(sale.items ?? [], (item) => item.quantity) },
  {
    key: "payments",
    header: "Paid by",
    showFrom: "lg",
    render: (sale) => unique((sale.payments ?? []).map((payment) => paymentMethodLabel(payment.method))).join(", "),
  },
  { key: "total", header: "Total", numeric: true, phone: "figure", render: (sale) => formatAmount(sale.total) },
];

export default function RecentSalesCard() {
  const sales = useSelector(selectRecentSales);
  return (
    <Card padding="none" className="overflow-hidden">
      <CardHeader title="Recent sales" className="mb-0 px-4 py-4 lg:px-6" />
      <DataTable columns={columns} rows={sales} emptyMessage="Completed sales show up here." className="rounded-none border-0 shadow-none" />
    </Card>
  );
}
