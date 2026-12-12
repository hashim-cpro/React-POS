import { useMemo } from "react";
import { useSelector } from "react-redux";
import { CubeIcon, CurrencyDollarIcon, ExclamationCircleIcon } from "@heroicons/react/24/outline";
import Grid from "../../components/Grid";
import Page from "../../components/Page";
import SplitView from "../../components/SplitView";
import StatCard from "../../components/StatCard";
import { formatCurrency } from "../../lib/format";
import { sumBy } from "../../lib/math";
import sortRecords from "../../lib/sort";
import { selectProducts } from "../inventory/inventorySlice";
import { needsRestock } from "../inventory/stock";
import { selectTodayTotal } from "../sales/salesSlice";
import LowStockCard from "./LowStockCard";
import RecentSalesCard from "./RecentSalesCard";

export default function DashboardPage() {
  const products = useSelector(selectProducts);
  const todayTotal = useSelector(selectTodayTotal);
  const lowStock = useMemo(
    () => sortRecords(products.filter(needsRestock), { key: "quantity", direction: "asc" }),
    [products]
  );

  return (
    <Page>
      <Grid columns={3}>
        <StatCard label="Today's Sales" value={formatCurrency(todayTotal)} icon={CurrencyDollarIcon} />
        <StatCard label="Items in Stock" value={sumBy(products, (product) => product.quantity)} icon={CubeIcon} />
        <StatCard
          label="Low Stock Items"
          value={lowStock.length}
          icon={ExclamationCircleIcon}
          tone={lowStock.length > 0 ? "warning" : "neutral"}
        />
      </Grid>
      <SplitView aside={<LowStockCard products={lowStock} />}>
        <RecentSalesCard />
      </SplitView>
    </Page>
  );
}
