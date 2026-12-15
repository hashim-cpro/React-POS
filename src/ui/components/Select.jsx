import { forwardRef } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import cx from "../../lib/cx";
import { fieldSurface } from "./fieldStyles";

const toOption = (option) => (typeof option === "object" ? option : { value: option, label: option });

const sizes = { sm: "h-control-sm", md: "h-control-md" };

const Select = forwardRef(function Select({ options, placeholder, size = "md", invalid = false, className, ...props }, ref) {
  return (
    <span className={cx("relative flex", className)}>
      <select
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cx(fieldSurface(invalid), sizes[size], "appearance-none truncate pl-3 pr-9 font-text focus-visible:outline-none")}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map(toOption).map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
    </span>
  );
});

export default Select;
