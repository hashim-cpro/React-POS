import { appConfig } from "../../lib/appConfig";
import cx from "../../lib/cx";
import { formatAmount, MINUS } from "../../lib/format";

const tones = {
  plain: "",
  auto: "text-danger-text",
  discount: "text-success-text",
};

export default function Money({ value, tone = "auto", symbol = true, symbolClassName = "mr-1 text-[0.58em] font-medium text-text-muted", className }) {
  const negative = value < 0;
  return (
    <span className={cx("whitespace-nowrap font-sans tabular-nums", negative && tones[tone], className)}>
      {symbol ? (
        <small className={symbolClassName}>
          {negative && MINUS}
          {appConfig.currencySymbol}
        </small>
      ) : (
        negative && MINUS
      )}
      {formatAmount(Math.abs(value || 0))}
    </span>
  );
}
