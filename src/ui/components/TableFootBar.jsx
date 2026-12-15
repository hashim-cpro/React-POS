import cx from "../../lib/cx";

export default function TableFootBar({ hint, className, children }) {
  return (
    <div className={cx("flex min-h-10 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-t bg-surface px-4 py-1.5 font-sans text-caption text-text-muted [&_b]:font-semibold [&_b]:tabular-nums [&_b]:text-text", className)}>
      {children}
      {hint && <span className="ml-auto hidden flex-wrap items-center gap-1.5 lg:flex touch:hidden">{hint}</span>}
    </div>
  );
}
