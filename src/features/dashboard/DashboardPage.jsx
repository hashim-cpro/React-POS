import { useState } from "react";
import Page from "../../components/Page";
import useNow from "../../hooks/useNow";
import { toDateInput } from "../../lib/format";
import TopBarActions from "../../layout/TopBarActions";
import DashboardHeader from "./DashboardHeader";
import KpiStrip from "./KpiStrip";
import NeedsYouCard from "./NeedsYouCard";
import PaymentsCard from "./PaymentsCard";
import PeriodControl from "./PeriodControl";
import RecentSalesCard from "./RecentSalesCard";
import SalesChartCard from "./SalesChartCard";
import TopCustomersCard from "./TopCustomersCard";
import TopProductsCard from "./TopProductsCard";
import useDashboard from "./useDashboard";

const todayRange = () => ({ from: toDateInput(), to: toDateInput() });

export default function DashboardPage() {
  const now = useNow();
  const [{ period, range }, setPeriod] = useState({ period: "today", range: todayRange() });
  const [metric, setMetric] = useState("sales");
  const data = useDashboard(period, range, now);
  const periodControl = (className) => (
    <PeriodControl
      period={period}
      range={range}
      compareLabel={data.window.compareLabel}
      onChange={(nextPeriod, nextRange) => setPeriod({ period: nextPeriod, range: nextRange })}
      className={className}
    />
  );

  return (
    <Page>
      <TopBarActions>{periodControl("hidden lg:flex")}</TopBarActions>
      {periodControl("flex flex-wrap lg:hidden")}
      <DashboardHeader now={now} lastSale={data.lastSale} />
      <KpiStrip data={data} metric={metric} onMetricChange={setMetric} />
      <div className="grid gap-4 xl:h-[330px] xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1.25fr)]">
        <SalesChartCard data={data} metric={metric} onMetricChange={setMetric} now={now} />
        <NeedsYouCard data={data} now={now} />
      </div>
      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,0.85fr)] 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,0.85fr)_minmax(0,1fr)]">
        <TopProductsCard products={data.topProducts} noun={data.window.noun} />
        <RecentSalesCard sales={data.recentSales} />
        <PaymentsCard payments={data.payments} cashSales={data.cashSales} paidOut={data.paidOut} />
        <TopCustomersCard customers={data.topCustomers} noun={data.window.noun} className="hidden 2xl:block" />
      </div>
    </Page>
  );
}
