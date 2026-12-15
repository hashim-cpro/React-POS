import { forwardRef } from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import KeyCombo from "../../components/KeyCombo";

const ListSearch = forwardRef(function ListSearch({ placeholder, value, onChange, onKeyDown }, ref) {
  return (
    <label className="flex h-control-sm w-full items-center gap-2 rounded-md border border-border-strong bg-surface pl-2.5 pr-1.5 font-text text-body-sm text-text transition-colors duration-fast focus-within:border-accent focus-within:shadow-[0_0_0_3px_var(--accent-ghost)] md:w-[260px]">
      <MagnifyingGlassIcon className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
      <input
        ref={ref}
        type="search"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        className="h-full min-w-0 flex-1 bg-transparent placeholder:text-text-placeholder focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      <KeyCombo combo={shortcuts.focusSearch} />
    </label>
  );
});

export default ListSearch;
