import { Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatMoney } from "../../lib/format";
import { chartColors } from "../../theme/tokens";

export default function ExpenseChart({ totals }) {
  const slices = totals.map((entry, index) => ({ ...entry, fill: chartColors[index % chartColors.length] }));

  return (
    <div className="h-64">
      <h3 className="text-lg font-semibold mb-4">Expense Distribution</h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={slices} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill={chartColors[0]} dataKey="value" />
          <Tooltip formatter={formatMoney} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
