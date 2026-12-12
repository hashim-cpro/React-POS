import cx from "../lib/cx";

export default function Label({ className, ...props }) {
  return <label className={cx("block text-sm font-medium text-text-secondary", className)} {...props} />;
}
