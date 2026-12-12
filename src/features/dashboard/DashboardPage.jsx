import { useMemo } from "react";
import { useSelector } from "react-redux";
import { CubeIcon, CurrencyDollarIcon, ExclamationCircleIcon } from "@heroicons/react/24/outline";
import Page from "../../components/Page";
import SplitView from "../../components/SplitView";
import { formatMoney } from "../../lib/format";
import { sumBy } from "../../lib/math";
import sortRecords from "../../lib/sort";
import { selectProducts } from "../inventory/inventorySlice";
import { needsRestock } from "../inventory/stock";
import { selectTodayTotal } from "../sales/salesSlice";
import LowStockCard from "./LowStockCard";
import RecentSalesCard from "./RecentSalesCard";
import StatCard from "./StatCard";

export default function DashboardPage() {
  const products = useSelector(selectProducts);
  const todayTotal = useSelector(selectTodayTotal);
  const lowStock = useMemo(
    () => sortRecords(products.filter(needsRestock), { key: "quantity", direction: "asc" }),
    [products]
  );

  return (
    <Page>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Today's Sales" value={formatMoney(todayTotal)} icon={CurrencyDollarIcon} />
        <StatCard title="Items in Stock" value={sumBy(products, (product) => product.quantity)} icon={CubeIcon} />
        <StatCard title="Low Stock Items" value={lowStock.length} icon={ExclamationCircleIcon} alert={lowStock.length > 0} />
      </div>
      <SplitView aside={<LowStockCard products={lowStock} />}>
        <RecentSalesCard />
      </SplitView>
    </Page>
  );
}
