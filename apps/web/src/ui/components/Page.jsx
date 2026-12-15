import cx from "../../lib/cx";

export default function Page({ className, children }) {
  return <div className={cx("flex min-h-0 flex-1 flex-col gap-4", className)}>{children}</div>;
}
