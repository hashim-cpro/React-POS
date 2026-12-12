import cx from "../lib/cx";

const variants = {
  display: "font-display text-4xl font-bold",
  heading: "font-display text-2xl font-bold",
  title: "text-lg font-semibold",
  value: "text-2xl font-bold",
  body: "",
  label: "block text-sm font-medium text-content-muted",
  muted: "text-sm text-content-muted",
  caption: "text-xs text-content-subtle",
};

export default function Text({ as: Tag = "p", variant = "body", className, ...props }) {
  return <Tag className={cx(variants[variant], className)} {...props} />;
}
