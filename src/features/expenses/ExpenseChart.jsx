import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import EmptyState from "../../components/EmptyState";
import { formatCurrency } from "../../lib/format";
import useActiveTheme from "../../theme/useActiveTheme";

export default function ExpenseChart({ totals }) {
  const { chart, color } = useActiveTheme();

  if (totals.length === 0) return <EmptyState>No expenses this month</EmptyState>;

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={totals} dataKey="value" nameKey="name" outerRadius={80} stroke={color.surface}>
            {totals.map((entry, index) => (
              <Cell key={entry.name} fill={chart[index % chart.length]} />
            ))}
          </Pie>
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
