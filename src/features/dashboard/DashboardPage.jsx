import { useMemo } from "react";
import { useSelector } from "react-redux";
import Money from "../../components/Money";
import Page from "../../components/Page";
import StatTile from "../../components/StatTile";
import { formatPercent } from "../../lib/format";
import { sumBy } from "../../lib/math";
import sortRecords from "../../lib/sort";
import { selectProducts } from "../inventory/inventorySlice";
import { needsRestock } from "../inventory/stock";
import { selectTodaySales, selectTodayTotal } from "../sales/salesSlice";
import { grossProfit } from "./dashboardStats";
import LowStockCard from "./LowStockCard";
import QuickActions from "./QuickActions";
import RecentSalesCard from "./RecentSalesCard";
import SalesByHourCard from "./SalesByHourCard";

export default function DashboardPage() {
  const products = useSelector(selectProducts);
  const todaySales = useSelector(selectTodaySales);
  const todayTotal = useSelector(selectTodayTotal);
  const profit = useMemo(() => grossProfit(todaySales), [todaySales]);
  const lowStock = useMemo(() => sortRecords(products.filter(needsRestock), { key: "quantity", direction: "asc" }), [products]);
  const unitsInStock = sumBy(products, (product) => product.quantity);

  return (
    <Page>
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <StatTile
          to="/sales"
          label="Sales today"
          value={<Money value={todayTotal} />}
          context={`${todaySales.length} ${todaySales.length === 1 ? "sale" : "sales"}`}
        />
        <StatTile
          label="Gross profit today"
          value={<Money value={profit} />}
          context={todayTotal ? `${formatPercent((profit / todayTotal) * 100)} margin` : "No sales yet"}
        />
        <StatTile to="/inventory" label="Units in stock" value={unitsInStock.toLocaleString("en-US")} context={`${products.length} products`} />
        <StatTile
          to="/inventory"
          label="Low stock"
          value={lowStock.length}
          valueTone={lowStock.length ? "warning" : "default"}
          context={lowStock.length ? "Need restocking" : "All healthy"}
          contextTone={lowStock.length ? "warning" : "success"}
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <SalesByHourCard />
        <LowStockCard products={lowStock} />
      </div>
      <QuickActions />
      <RecentSalesCard />
    </Page>
  );
}
