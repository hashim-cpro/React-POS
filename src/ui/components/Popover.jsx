import cx from "../../lib/cx";

export default function Popover({ className, children }) {
  return (
    <div className={cx("absolute right-0 top-full z-popover mt-2 rounded-lg border bg-surface-raised shadow-popover contrast:border-2", className)}>
      {children}
    </div>
  );
}
