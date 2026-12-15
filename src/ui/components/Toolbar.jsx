import cx from "../../lib/cx";

export default function Toolbar({ className, children }) {
  return <div className={cx("flex flex-wrap items-center gap-2", className)}>{children}</div>;
}
