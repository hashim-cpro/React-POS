import { useSelector } from "react-redux";
import Card from "../../components/Card";
import CardBody from "../../components/CardBody";
import CardHeader from "../../components/CardHeader";
import CardTitle from "../../components/CardTitle";
import EmptyState from "../../components/EmptyState";
import { formatAmount, formatDate, formatMoney } from "../../lib/format";
import { selectPurchases } from "./purchasesSlice";

export default function RecentPurchasesCard() {
  const purchases = useSelector(selectPurchases);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Purchases</CardTitle>
      </CardHeader>
      <CardBody>
        <div className="space-y-4">
          {purchases.slice(0, 5).map((purchase) => (
            <div key={purchase.id} className="border-b pb-4 last:border-b-0 last:pb-0">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">{purchase.productName}</p>
                  <p className="text-sm text-text-secondary">{formatDate(purchase.date)}</p>
                </div>
                <p className="font-medium">{formatMoney(purchase.totalCost)}</p>
              </div>
              <div className="mt-1 text-sm text-text-secondary">
                Quantity: {purchase.quantity} @ ${formatAmount(purchase.costPerUnit)}/unit
              </div>
              {purchase.supplier && <div className="mt-1 text-sm text-text-secondary">Supplier: {purchase.supplier}</div>}
            </div>
          ))}
          {purchases.length === 0 && <EmptyState>No recent purchases</EmptyState>}
        </div>
      </CardBody>
    </Card>
  );
}
