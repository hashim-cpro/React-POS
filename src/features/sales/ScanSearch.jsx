import { forwardRef, useId } from "react";
import { MagnifyingGlassIcon, QrCodeIcon } from "@heroicons/react/24/outline";
import SearchField from "../../components/SearchField";
import ScanResults from "./ScanResults";
import ScanStatus from "./ScanStatus";

const ScanSearch = forwardRef(function ScanSearch({ entry, placeholder, touch = false, scannerSeen, className }, ref) {
  const listId = useId();
  const { query, results, cursor, setCursor, setQuery, onKeyDown, pick, priceOf, searchText } = entry;
  const open = results.length > 0;

  return (
    <div className={className ?? "relative"}>
      <SearchField
        ref={ref}
        size="lg"
        icon={touch ? MagnifyingGlassIcon : QrCodeIcon}
        placeholder={placeholder}
        aria-label="Scan or search products"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${cursor}` : undefined}
        shortcut={touch ? null : undefined}
        status={scannerSeen && !touch ? <ScanStatus /> : null}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={onKeyDown}
      />
      {open && <ScanResults id={listId} products={results} cursor={cursor} query={searchText} priceOf={priceOf} onPick={pick} onHover={setCursor} />}
    </div>
  );
});

export default ScanSearch;
