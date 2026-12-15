import cx from "../../lib/cx";

const fills = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  chart: "bg-chart-1",
};

export default function Meter({ value, max = 1, tone = "success", className }) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <span className={cx("inline-block h-1.5 w-14 shrink-0 overflow-hidden rounded-[3px] bg-surface-sunken align-middle shadow-[inset_0_0_0_1px_var(--border)]", className)} aria-hidden="true">
      <span className={cx("block h-full origin-left rounded-[3px]", fills[tone])} style={{ width: `${percent}%` }} />
    </span>
  );
}
