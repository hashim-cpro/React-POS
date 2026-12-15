import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { groupRows } from "../../../lib/rowOrder";
import { computeTotal } from "../../../lib/totals";
import { themeColor } from "../../theme/tokens";
import { bucketValue, formatFieldValue, formatFilterKey } from "./fields";
import { isNumericField } from "./fieldTypes";
import MessagePanel from "./MessagePanel";

const TICK = { fontSize: 11, fill: themeColor("text-muted"), fontFamily: "Poppins, system-ui, sans-serif" };

export default function ChartLayout({ listView, message }) {
  const { rows, read, fields, fieldsById, view, columns } = listView;
  const valueField = fieldsById[view.chart?.value] ?? columns.find((column) => !column.hidden && isNumericField(column.fieldDef))?.fieldDef ?? fields.find(isNumericField);
  const byField = fieldsById[view.chart?.by] ?? fields.find((field) => field.type === "select") ?? fields.find((field) => !isNumericField(field));

  const data = useMemo(
    () =>
      groupRows(rows, (row) => bucketValue(byField, read(row, byField.id)) ?? "")
        .map((group) => ({ label: formatFilterKey(byField, group.key), value: computeTotal("sum", group.rows.map((row) => read(row, valueField.id))) ?? 0 }))
        .sort((a, b) => b.value - a.value),
    [rows, read, byField, valueField]
  );

  if (!rows.length || !valueField) return <MessagePanel>{message}</MessagePanel>;

  return (
    <section aria-label={`${valueField.name} by ${byField.name}`} className="flex min-h-[320px] flex-1 flex-col gap-3 rounded-lg border bg-surface p-4 shadow-card">
      <h2 className="font-sans text-title-3 text-text">
        {valueField.name} by {byField.name.toLowerCase()}
      </h2>
      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={themeColor("border")} strokeDasharray="2 4" />
            <XAxis dataKey="label" tick={TICK} tickLine={false} axisLine={{ stroke: themeColor("border") }} interval={0} />
            <YAxis tick={TICK} tickLine={false} axisLine={false} width={48} />
            <Tooltip formatter={(value) => [formatFieldValue(valueField, value), valueField.name]} cursor={{ fill: themeColor("accent-ghost") }} />
            <Bar dataKey="value" fill={themeColor("chart-1")} maxBarSize={36} radius={[2, 2, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
