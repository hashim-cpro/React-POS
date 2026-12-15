import cx from "../../lib/cx";

const paddings = {
  none: "",
  sm: "p-4",
  md: "p-4 lg:p-6",
};

export default function Card({ as: Tag = "section", padding = "md", className, children }) {
  return (
    <Tag className={cx("min-w-0 rounded-lg border bg-surface shadow-card contrast:border-border", paddings[padding], className)}>
      {children}
    </Tag>
  );
}
