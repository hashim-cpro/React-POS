import cx from "../../lib/cx";

export default function Skeleton({ width, className }) {
  return (
    <span
      aria-hidden="true"
      style={{ width }}
      className={cx("inline-block h-2.5 animate-skeleton rounded-[3px] bg-surface-sunken align-middle shadow-[inset_0_0_0_1px_var(--border)]", className)}
    />
  );
}
