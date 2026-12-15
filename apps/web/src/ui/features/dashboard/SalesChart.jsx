import { Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatAmount } from "../../../lib/format";
import { themeColor } from "../../theme/tokens";

const FONT = "Poppins, system-ui, sans-serif";
const AXIS_TICK = { fontSize: 11, fill: themeColor("text-muted"), fontFamily: FONT };
const TOOLTIP = {
  contentStyle: {
    background: themeColor("surface-raised"),
    border: `1px solid ${themeColor("border")}`,
    borderRadius: 6,
    boxShadow: "var(--shadow-popover)",
    fontFamily: FONT,
    fontSize: 12,
    color: themeColor("text"),
  },
  labelStyle: { color: themeColor("text-muted") },
  cursor: { fill: themeColor("accent-ghost") },
};

const compact = (value) => (value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k` : String(value));

const MIN_WIDTH = { hourly: 44, daily: 22 };

export default function SalesChart({ rows, money, hourly, names, nowLabel, nowText, busiest, inProgress }) {
  const format = (value) => (money ? formatAmount(value) : String(value));
  const minWidth = rows.length * (hourly ? MIN_WIDTH.hourly : MIN_WIDTH.daily);
  return (
    <div className="h-full min-h-[200px] overflow-hidden @max-md:overflow-x-auto">
      <div className="h-full @max-md:min-w-[var(--chart-min-width)]" style={{ "--chart-min-width": `${minWidth}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} barGap={2} barCategoryGap="30%" margin={{ top: 14, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={themeColor("border")} strokeDasharray="2 4" />
            <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={{ stroke: themeColor("border") }} interval={0} />
            <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={36} tickFormatter={compact} allowDecimals={false} />
            <Tooltip formatter={(value, name) => [format(value), name]} {...TOOLTIP} />
            <Bar dataKey="comparison" name={names.comparison} fill={themeColor("chart-6")} fillOpacity={0.55} maxBarSize={14} radius={[2, 2, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="current" name={names.current} fill={themeColor("chart-1")} maxBarSize={14} radius={[2, 2, 0, 0]} isAnimationActive={false}>
              {rows.map((row, index) => (
                <Cell key={row.label} fillOpacity={index === inProgress ? 0.55 : 1} />
              ))}
              <LabelList
                dataKey="current"
                position="top"
                content={({ x, y, width, value, index }) =>
                  index === busiest && value ? (
                    <text
                      x={rows[index].label === nowLabel ? x - 3 : x + width / 2}
                      y={y - 5}
                      textAnchor={rows[index].label === nowLabel ? "end" : "middle"} fontSize={11} fontWeight={600} fontFamily={FONT} fill={themeColor("text")}>
                      {format(value)}
                    </text>
                  ) : null
                }
              />
            </Bar>
            {nowLabel !== undefined && (
              <ReferenceLine
                x={nowLabel}
                stroke={themeColor("accent")}
                strokeWidth={1.5}
                label={{ value: nowText, position: "insideTopLeft", fill: themeColor("accent-text"), fontSize: 11, fontWeight: 600, fontFamily: FONT, offset: 6 }}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
