import cx from "../../lib/cx";

export default function EmptyState({ icon: Icon, title, className, children }) {
  return (
    <div className={cx("flex flex-col items-center gap-2 px-4 py-10 text-center", className)}>
      {Icon && <Icon className="h-6 w-6 text-text-muted" aria-hidden="true" />}
      {title && <p className="font-sans text-title-3 text-text">{title}</p>}
      {children && <div className="font-sans text-body-sm text-text-muted">{children}</div>}
    </div>
  );
}
