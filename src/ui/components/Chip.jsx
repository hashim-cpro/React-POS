import { forwardRef } from "react";
import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import cx from "../../lib/cx";

const Chip = forwardRef(function Chip({ label, value, open = false, onRemove, removeLabel, className, ...props }, ref) {
  const set = value !== undefined && value !== null && value !== "";
  return (
    <span
      className={cx(
        "inline-flex h-control-sm shrink-0 items-center whitespace-nowrap rounded-md border font-sans text-label-sm transition-colors duration-instant",
        set ? "border-solid border-border-strong bg-surface text-text-muted" : "border-dashed border-border-strong text-text-secondary hover:bg-accent-ghost hover:text-text",
        open && "border-accent shadow-[0_0_0_3px_var(--accent-ghost)]",
        className
      )}
    >
      <button ref={ref} type="button" aria-expanded={open} className={cx("inline-flex h-full items-center gap-1.5 rounded-md focus-visible:-outline-offset-2", set ? "pl-2.5 pr-1" : "px-2.5")} {...props}>
        {!set && <PlusIcon className="h-4 w-4" aria-hidden="true" />}
        {label}
        {set && <b className="max-w-[220px] truncate font-semibold text-text">{value}</b>}
      </button>
      {set && onRemove && (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          className="mr-1 inline-flex h-6 w-6 items-center justify-center border-l text-text-muted hover:text-text"
        >
          <XMarkIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </span>
  );
});

export default Chip;
