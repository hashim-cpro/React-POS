import cx from "../lib/cx";

export default function DetailRow({ label, value, emphasis = false, className }) {
  return (
    <div className={cx("flex items-center justify-between gap-4", emphasis ? "text-base font-bold" : "text-sm", className)}>
      <span className={cx(!emphasis && "opacity-75")}>{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
