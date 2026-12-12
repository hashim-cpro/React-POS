import cx from "../lib/cx";

export default function CardHeader({ className, children }) {
  return <div className={cx("p-4 border-b border-border-color", className)}>{children}</div>;
}
