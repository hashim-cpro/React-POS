import cx from "../../../lib/cx";

const tones = { default: "text-text-secondary", discount: "text-success-text", strong: "text-text-secondary" };

export default function TotalsRow({ label, value, tone = "default", className }) {
  return (
    <div className={cx("flex justify-between gap-3 font-sans text-cart font-normal tabular-nums", tones[tone], className)}>
      <span>{label}</span>
      {tone === "strong" ? <b className="font-semibold text-text">{value}</b> : <span>{value}</span>}
    </div>
  );
}
