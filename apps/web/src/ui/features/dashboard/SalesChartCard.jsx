import { format } from "date-fns";
import Card from "../../components/Card";
import SegmentedControl from "../../components/SegmentedControl";
import { countLabel, formatMoney } from "../../../lib/format";
import { themeColor } from "../../theme/tokens";
import ChartKey from "./ChartKey";
import { busiestBucket, leadSince, METRICS } from "./dashboardStats";
import SalesChart from "./SalesChart";

const METRIC_OPTIONS = Object.entries(METRICS).map(([value, metric]) => ({ value, label: metric.label }));
const QUIET_HOURS = { from: 9, to: 20 };

const visibleRange = (window, series, upto) => {
  if (!window.hourly) return { from: 0, to: window.buckets.length - 1 };
  const active = window.buckets.map((_, index) => index).filter((index) => series.current[index] || series.comparison[index]);
  const marks = window.end.getTime() >= window.start.getTime() + 86400000 ? active : [...active, upto];
  if (!active.length) return { from: Math.min(QUIET_HOURS.from, upto), to: Math.max(QUIET_HOURS.to, upto) };
  return { from: Math.min(...marks), to: Math.max(...marks) };
};

const bucketName = (window, bucket) => (window.hourly ? `${String(bucket.key).padStart(2, "0")}:00` : format(bucket.start, "d MMM"));

const finding = (window, series, upto, metric) => {
  const amount = (value) => (metric.money ? formatMoney(value) : countLabel(value, "bill"));
  const total = series.current.slice(0, upto + 1).reduce((sum, value) => sum + value, 0);
  if (!total) return `No ${metric.label.toLowerCase()} yet ${window.noun}`;
  const best = busiestBucket(series.current.slice(0, upto + 1));
  const { ahead, since } = leadSince(series.current, series.comparison, upto);
  const when = window.hourly ? `at ${bucketName(window, window.buckets[best])}` : `on ${bucketName(window, window.buckets[best])}`;
  const sinceText = since ? ` since ${bucketName(window, window.buckets[since])}` : "";
  return `Busiest ${when} · ${amount(series.current[best])}, ${ahead ? "ahead of" : "behind"} ${window.compareName}${sinceText}`;
};

export default function SalesChartCard({ data, metric, onMetricChange, now }) {
  const { window, upto } = data;
  const series = data.chart[metric];
  const { from, to } = visibleRange(window, series, upto);
  const live = window.end.getTime() === now.getTime();
  const rows = window.buckets.slice(from, to + 1).map((bucket, offset) => ({
    label: bucket.label,
    current: from + offset <= upto ? series.current[from + offset] : null,
    comparison: series.comparison[from + offset],
  }));
  const best = busiestBucket(series.current.slice(0, upto + 1));

  return (
    <Card padding="none" className="flex min-h-[300px] flex-col p-4 lg:p-5">
      <div className="mb-1 flex flex-wrap items-center gap-3">
        <h2 className="font-sans text-title-2 text-text">{window.hourly ? "Sales by hour" : "Sales by day"}</h2>
        <SegmentedControl label="Chart figure" size="sm" options={METRIC_OPTIONS} value={metric} onChange={onMetricChange} />
        <span className="ml-auto flex items-center gap-2.5">
          <ChartKey color={themeColor("chart-1")} label={window.currentName} />
          <ChartKey color={themeColor("chart-6")} label={window.compareShort} />
        </span>
      </div>
      <p className="mb-2 font-sans text-caption text-text-muted">{finding(window, series, upto, METRICS[metric])}</p>
      <div className="min-h-0 flex-1">
        <SalesChart
          rows={rows}
          hourly={window.hourly}
          money={METRICS[metric].money}
          names={{ current: window.currentName, comparison: window.compareShort }}
          nowLabel={live && window.hourly ? window.buckets[upto].label : undefined}
          nowText={`Now ${format(now, "HH:mm")}`}
          busiest={best - from}
          inProgress={live ? upto - from : undefined}
        />
      </div>
    </Card>
  );
}
