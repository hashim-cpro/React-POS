import { forwardRef } from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

const MenuSearch = forwardRef(function MenuSearch({ placeholder, ...props }, ref) {
  return (
    <label className="mb-1 flex h-[34px] shrink-0 items-center gap-2 border-b px-2 font-text text-body text-text">
      <MagnifyingGlassIcon className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
      <input
        ref={ref}
        type="search"
        autoComplete="off"
        data-autofocus=""
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent placeholder:text-text-muted focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
    </label>
  );
});

export default MenuSearch;
