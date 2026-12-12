import cx from "../lib/cx";

export default function EmptyState({ as: Tag = "p", className, children }) {
  return <Tag className={cx("text-center text-text-secondary", className)}>{children}</Tag>;
}
