import cx from "../../lib/cx";

export default function MenuLabel({ className, children }) {
  return <div className={cx("px-2.5 pb-1 pt-2 font-sans text-caption font-medium text-text-muted", className)}>{children}</div>;
}
