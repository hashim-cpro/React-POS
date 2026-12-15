import cx from "../../lib/cx";

export default function CardHeader({ title, className, children }) {
  return (
    <div className={cx("mb-4 flex flex-wrap items-center gap-3", className)}>
      <h2 className="font-sans text-title-2 text-text">{title}</h2>
      {children && <div className="ml-auto flex items-center gap-2">{children}</div>}
    </div>
  );
}
