import cx from "../../lib/cx";

export default function TotalsRow({ label, value, tone }) {
  return (
    <div className={cx("flex justify-between font-sans text-cart font-normal tabular-nums", tone === "success" ? "text-success-text" : "text-text-secondary")}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
