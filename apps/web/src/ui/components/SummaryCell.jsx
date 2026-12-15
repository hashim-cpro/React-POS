import cx from "../../lib/cx";

const valueTones = {
  default: "text-text",
  warning: "text-warning-text",
  danger: "text-danger-text",
};

const sizes = {
  md: { cell: "px-4 py-3", value: "text-title-2" },
  lg: { cell: "px-5 pb-3.5 pt-4", value: "mt-1 text-figure-lg" },
};

export default function SummaryCell({ label, value, prefix, tone = "default", context, selected = false, size = "md", onClick, children }) {
  const Tag = onClick ? "button" : "div";
  const styles = sizes[size];
  return (
    <Tag
      type={onClick ? "button" : undefined}
      aria-pressed={onClick ? selected : undefined}
      onClick={onClick}
      className={cx(
        "relative flex min-w-0 flex-col gap-0.5 border-l text-left transition-colors duration-instant first:border-l-0 @max-md:[&:nth-child(n+3)]:hidden @max-md:[&:nth-child(odd)]:border-l-0",
        styles.cell,
        onClick && "hover:bg-accent-ghost focus-visible:-outline-offset-2",
        selected && "shadow-[inset_0_-3px_0_var(--accent)]"
      )}
    >
      <span className="flex items-center gap-1.5 font-sans text-caption text-text-muted">{label}</span>
      <span className={cx("whitespace-nowrap font-sans tabular-nums", styles.value, valueTones[tone])}>
        {prefix && <small className="mr-[3px] text-caption font-medium text-text-muted">{prefix}</small>}
        {value}
      </span>
      {typeof context === "string" ? <span className="truncate font-sans text-caption text-text-muted">{context}</span> : context}
      {children}
    </Tag>
  );
}
