import cx from "../../../lib/cx";

export default function ReceiptRow({ label, value, className }) {
  return (
    <div className={cx("flex justify-between", className)}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
