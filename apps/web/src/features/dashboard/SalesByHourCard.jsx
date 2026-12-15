import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format } from "date-fns";
import Card from "../../components/Card";
import CardHeader from "../../components/CardHeader";
import { formatMoney } from "../../lib/format";
import { themeColor } from "../../theme/tokens";
import { selectSales } from "../sales/salesSlice";
import ChartLegendItem from "./ChartLegendItem";
import { salesByHour } from "./dashboardStats";

const AXIS = { fontSize: 11, fill: themeColor("text-muted"), fontFamily: "Poppins" };
const TOOLTIP = {
  contentStyle: { background: themeColor("surface-raised"), border: `1px solid ${themeColor("border")}`, borderRadius: 6, fontFamily: "Poppins", fontSize: 12 },
  cursor: { fill: themeColor("accent-ghost") },
};

export default function SalesByHourCard() {
  const sales = useSelector(selectSales);
  const data = useMemo(() => salesByHour(sales), [sales]);
  const lastWeekLabel = `Last ${format(new Date(), "EEE")}`;

  return (
    <Card className="flex min-h-[320px] flex-col">
      <CardHeader title="Sales by hour">
        <ChartLegendItem color={themeColor("chart-1")} label="Today" />
        <ChartLegendItem color={themeColor("chart-6")} label={lastWeekLabel} />
      </CardHeader>
      <div className="min-h-[220px] flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={2} margin={{ top: 4, right: 0, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} stroke={themeColor("border")} />
            <XAxis dataKey="hour" tick={AXIS} tickLine={false} axisLine={false} interval={1} />
            <YAxis tick={AXIS} tickLine={false} axisLine={false} width={48} />
            <Tooltip formatter={(value) => formatMoney(value)} {...TOOLTIP} />
            <Bar dataKey="lastWeek" name={lastWeekLabel} fill={themeColor("chart-6")} fillOpacity={0.45} radius={[3, 3, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="today" name="Today" fill={themeColor("chart-1")} radius={[3, 3, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
