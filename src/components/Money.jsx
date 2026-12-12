import { appConfig } from "../app/config";
import cx from "../lib/cx";
import { formatAmount } from "../lib/format";

export default function Money({ value, symbolClassName = "mr-1 text-[0.58em] font-medium text-text-muted", className }) {
  return (
    <span className={cx("whitespace-nowrap font-sans tabular-nums", className)}>
      <small className={symbolClassName}>{appConfig.currencySymbol}</small>
      {formatAmount(value)}
    </span>
  );
}
