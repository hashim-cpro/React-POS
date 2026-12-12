import { Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import EmptyState from "../../components/EmptyState";
import { formatCurrency } from "../../lib/format";
import useActiveTheme from "../../theme/useActiveTheme";

export default function ExpenseChart({ totals }) {
  const { chart, color } = useActiveTheme();

  const slices = totals.map((entry, index) => ({ ...entry, fill: chart[index % chart.length] }));

  if (totals.length === 0) return <EmptyState>No expenses this month</EmptyState>;

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={slices} dataKey="value" nameKey="name" outerRadius={80} stroke={color.surface} />
          <Tooltip
            formatter={formatCurrency}
            contentStyle={{ background: color.surface, borderColor: color.border, color: color.content }}
            itemStyle={{ color: color.content }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
