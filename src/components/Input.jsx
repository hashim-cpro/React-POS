import { forwardRef } from "react";
import cx from "../lib/cx";
import { fieldSurface, invalidSurface } from "./fieldStyles";

const sizes = { sm: "h-control-sm", md: "h-control-md" };

const Input = forwardRef(function Input(
  { icon: Icon, prefix, suffix, numeric = false, invalid = false, size = "md", type = "text", className, ...props },
  ref
) {
  return (
    <span className={cx(fieldSurface, "flex items-center gap-2 px-3", sizes[size], invalid && invalidSurface, className)}>
      {Icon && <Icon className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />}
      {prefix && <span className="font-sans text-label-sm text-text-muted">{prefix}</span>}
      <input
        ref={ref}
        type={type}
        aria-invalid={invalid || undefined}
        className={cx(
          "h-full min-w-0 flex-1 bg-transparent font-text focus-visible:outline-none",
          numeric && "text-right font-sans font-medium tabular-nums"
        )}
        {...props}
      />
      {suffix}
    </span>
  );
});

export default Input;
