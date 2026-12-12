import { useSelector } from "react-redux";
import Card from "../../components/Card";
import CardBody from "../../components/CardBody";
import CardHeader from "../../components/CardHeader";
import CardTitle from "../../components/CardTitle";
import DataTable from "../../components/DataTable";
import { formatDate, formatMoney } from "../../lib/format";
import { selectPurchases } from "./purchasesSlice";

const columns = [
  { key: "date", header: "Date", className: "whitespace-nowrap text-sm text-text-secondary", render: (p) => formatDate(p.date) },
  { key: "productName", header: "Product", className: "whitespace-nowrap text-sm text-text-primary" },
  { key: "totalCost", header: "Total", className: "whitespace-nowrap text-sm text-text-primary", render: (p) => formatMoney(p.totalCost) },
];

export default function PurchaseHistoryCard() {
  const purchases = useSelector(selectPurchases);

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Purchase History</CardTitle>
      </CardHeader>
      <CardBody>
        <DataTable columns={columns} rows={purchases} size="compact" bodyClassName="" hoverRows />
      </CardBody>
    </Card>
  );
}
