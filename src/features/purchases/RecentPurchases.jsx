import { useSelector } from "react-redux";
import Card from "../../components/Card";
import CardHeader from "../../components/CardHeader";
import EmptyState from "../../components/EmptyState";
import { formatAmount, formatDay, formatMoney } from "../../lib/format";
import ProductName from "../inventory/ProductName";
import { selectPurchases } from "./purchasesSlice";

const VISIBLE = 8;

export default function RecentPurchases() {
  const purchases = useSelector(selectPurchases);

  return (
    <Card padding="none" className="self-start">
      <CardHeader title="Recent purchases" className="mb-0 px-4 pt-4 lg:px-5" />
      <ul className="mt-3">
        {purchases.slice(0, VISIBLE).map((purchase) => (
          <li key={purchase.id} className="flex flex-col gap-0.5 border-t px-4 py-2.5 lg:px-5">
            <div className="flex items-start justify-between gap-3">
              <ProductName name={purchase.productName} className="text-product" />
              <span className="font-sans text-cart text-text">{formatAmount(purchase.totalCost)}</span>
            </div>
            <p className="font-sans text-caption text-text-muted">
              {formatDay(purchase.date)} · {purchase.quantity} × {formatMoney(purchase.costPerUnit)}
              {purchase.supplier && ` · ${purchase.supplier}`}
            </p>
          </li>
        ))}
      </ul>
      {purchases.length === 0 && <EmptyState className="border-t">Saved purchases show up here.</EmptyState>}
    </Card>
  );
}
