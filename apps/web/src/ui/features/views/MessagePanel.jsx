import cx from "../../../lib/cx";

export default function MessagePanel({ framed = true, children }) {
  return <div className={cx("flex min-h-[168px] items-center justify-center p-4", framed ? "rounded-lg border bg-surface shadow-card" : "bg-surface")}>{children}</div>;
}
