import cx from "../lib/cx";

export default function SplitView({ aside, mainClassName, asideClassName, children }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className={cx("lg:col-span-2", mainClassName)}>{children}</div>
      <div className={asideClassName}>{aside}</div>
    </div>
  );
}
