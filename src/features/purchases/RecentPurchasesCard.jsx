import { useSelector } from "react-redux";
import Card from "../../components/Card";
import DetailRow from "../../components/DetailRow";
import EmptyState from "../../components/EmptyState";
import Text from "../../components/Text";
import { formatCurrency, formatDate } from "../../lib/format";
import { selectPurchases } from "./purchasesSlice";

export default function RecentPurchasesCard() {
  const purchases = useSelector(selectPurchases).slice(0, 5);

  return (
    <Card title="Recent Purchases">
      <div className="divide-y divide-border">
        {purchases.map((purchase) => (
          <div key={purchase.id} className="space-y-1 py-3 first:pt-0 last:pb-0">
            <DetailRow label={purchase.productName} value={formatCurrency(purchase.totalCost)} className="font-medium" />
            <Text variant="muted">{formatDate(purchase.date)}</Text>
            <Text variant="muted">
              {purchase.quantity} @ {formatCurrency(purchase.costPerUnit)}/unit
              {purchase.supplier && ` · ${purchase.supplier}`}
            </Text>
          </div>
        ))}
        {purchases.length === 0 && <EmptyState>No recent purchases</EmptyState>}
      </div>
    </Card>
  );
}
