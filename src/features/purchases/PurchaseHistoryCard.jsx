import { useSelector } from "react-redux";
import Card from "../../components/Card";
import DataTable from "../../components/DataTable";
import { formatCurrency, formatDate } from "../../lib/format";
import { selectPurchases } from "./purchasesSlice";

const columns = [
  { key: "date", header: "Date", render: (purchase) => formatDate(purchase.date) },
  { key: "productName", header: "Product" },
  { key: "totalCost", header: "Total", align: "right", render: (purchase) => formatCurrency(purchase.totalCost) },
];

export default function PurchaseHistoryCard() {
  const purchases = useSelector(selectPurchases);
  return (
    <Card title="Purchase History" flush>
      <DataTable columns={columns} rows={purchases} emptyMessage="No purchases recorded yet" />
    </Card>
  );
}
