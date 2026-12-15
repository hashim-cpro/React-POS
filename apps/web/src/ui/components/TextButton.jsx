import { forwardRef } from "react";
import cx from "../../lib/cx";

const TextButton = forwardRef(function TextButton({ className, children, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={cx("inline-flex h-control-sm shrink-0 items-center whitespace-nowrap rounded-md px-2.5 font-sans text-label-sm text-accent-text hover:bg-accent-ghost", className)}
      {...props}
    >
      {children}
    </button>
  );
});

export default TextButton;
