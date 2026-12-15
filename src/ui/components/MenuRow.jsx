import cx from "../../lib/cx";

export default function MenuRow({ label, className, children }) {
  return (
    <div className={cx("flex min-h-9 items-center justify-between gap-3 whitespace-nowrap px-2.5 font-sans text-label font-normal text-text", className)}>
      {label}
      {children}
    </div>
  );
}
