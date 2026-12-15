import cx from "../../../lib/cx";

export default function SizeChip({ className, children }) {
  return (
    <span className={cx("inline-block h-5 whitespace-nowrap leading-[18px] rounded-xs border border-border-strong px-1.5 font-sans text-kbd text-text", className)}>
      {children}
    </span>
  );
}
