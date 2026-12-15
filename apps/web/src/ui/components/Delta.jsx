import cx from "../../lib/cx";
import { formatPercent } from "../../lib/format";

const toneOf = (change, upIsGood) => {
  if (!change) return "text-text-muted";
  return change > 0 === upIsGood ? "text-success-text" : "text-danger-text";
};

export default function Delta({ change, upIsGood = true, className, children }) {
  const known = Number.isFinite(change);
  return (
    <span className={cx("inline-flex min-w-0 items-center gap-[3px] font-sans text-caption font-medium", known ? toneOf(change, upIsGood) : "text-text-muted", className)}>
      <span className="truncate">
        {known && change !== 0 && `${change > 0 ? "▲" : "▼"} ${formatPercent(Math.abs(change) * 100)} `}
        {children}
      </span>
    </span>
  );
}
