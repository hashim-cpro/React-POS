import { forwardRef } from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import cx from "../../lib/cx";
import KeyCombo from "./KeyCombo";

const sizes = {
  md: "h-control-md border focus-within:shadow-[0_0_0_3px_var(--accent-ghost)]",
  lg: "h-control-lg border-2 text-body-lg focus-within:shadow-[0_0_0_4px_var(--accent-ghost)]",
};

const SearchField = forwardRef(function SearchField(
  { icon: Icon = MagnifyingGlassIcon, size = "md", status, shortcut = "/", className, ...props },
  ref
) {
  return (
    <span
      className={cx(
        "flex w-full items-center gap-3 rounded-md border-border bg-surface pl-4 pr-2 text-text transition-colors duration-fast focus-within:border-accent",
        sizes[size],
        className
      )}
    >
      <Icon className="h-5 w-5 shrink-0 text-text-muted" aria-hidden="true" />
      <input
        ref={ref}
        type="search"
        autoComplete="off"
        className="h-full min-w-0 flex-1 bg-transparent font-text focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
      {status}
      {shortcut && <KeyCombo combo={shortcut} />}
    </span>
  );
});

export default SearchField;
