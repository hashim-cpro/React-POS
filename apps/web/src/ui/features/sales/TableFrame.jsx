import { forwardRef } from "react";
import cx from "../../../lib/cx";

const TableFrame = forwardRef(function TableFrame({ label, className, children, ...props }, ref) {
  return (
    <div ref={ref} className={cx("min-h-0 overflow-auto rounded-lg border bg-surface shadow-card", className)} {...props}>
      <table className="w-full border-collapse" aria-label={label}>
        {children}
      </table>
    </div>
  );
});

export default TableFrame;
