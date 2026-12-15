import { forwardRef } from "react";
import cx from "../../lib/cx";
import { affixText, fieldSurface } from "./fieldStyles";

const sizes = { cell: "h-[30px] px-2", sm: "h-control-sm px-3", md: "h-control-md px-3", lg: "h-control-lg px-3 text-body-lg" };

const renderAffix = (affix) => (typeof affix === "string" ? <span className={affixText}>{affix}</span> : affix);

const selectAll = (onFocus) => (event) => {
  event.target.select();
  onFocus?.(event);
};

const Input = forwardRef(function Input(
  { icon: Icon, prefix, suffix, numeric = false, invalid = false, ghost = false, size = "md", type = "text", className, inputClassName, onFocus, ...props },
  ref
) {
  return (
    <span className={cx(fieldSurface(invalid, ghost), "flex items-center gap-2", sizes[size], className)}>
      {Icon && <Icon className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />}
      {renderAffix(prefix)}
      <input
        ref={ref}
        type={type}
        aria-invalid={invalid || undefined}
        onFocus={numeric ? selectAll(onFocus) : onFocus}
        className={cx(
          "h-full min-w-0 flex-1 bg-transparent font-text focus-visible:outline-none disabled:cursor-not-allowed",
          numeric && "text-right font-sans font-medium tabular-nums",
          inputClassName
        )}
        {...props}
      />
      {renderAffix(suffix)}
    </span>
  );
});

export default Input;
