import cx from "../lib/cx";

export default function Card({ className, children }) {
  return <div className={cx("bg-bg-secondary rounded-lg shadow", className)}>{children}</div>;
}
