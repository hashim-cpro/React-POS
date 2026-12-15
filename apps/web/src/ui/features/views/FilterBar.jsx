import { forwardRef, useState } from "react";
import { ChevronDownIcon, FunnelIcon } from "@heroicons/react/24/outline";
import Button from "../../components/Button";
import Chip from "../../components/Chip";
import Popup from "../../components/Popup";
import TextButton from "../../components/TextButton";
import { listShortcuts } from "../../app/shortcuts";
import useShortcut from "../../hooks/useShortcut";
import { isFilterSet } from "../../../lib/rowFilters";
import AddFilterMenu from "./AddFilterMenu";
import FilterEditor from "./FilterEditor";
import FiltersSheet from "./FiltersSheet";
import ListSearch from "./ListSearch";
import { describeFilterValue } from "./viewModel";

const FilterBar = forwardRef(function FilterBar({ listView, viewButtonRef, viewMenuOpen, onViewMenu, onSearchKeyDown, extra }, searchRef) {
  const { view, fieldsById, list, query, actions } = listView;
  const [editing, setEditing] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const filters = (view.filters ?? []).filter(isFilterSet);
  const suggested = (list.filterChips ?? []).filter((id) => fieldsById[id] && !filters.some((filter) => filter.field === id));
  const close = () => setEditing(null);

  useShortcut(listShortcuts.addFilter, () => setEditing({ field: null, anchor: searchRef.current }), { inFields: true });

  return (
    <div className="flex min-w-0 items-center gap-2 max-md:flex-col max-md:items-stretch md:flex-wrap">
      <ListSearch ref={searchRef} placeholder={list.searchPlaceholder} value={query} onChange={actions.setQuery} onKeyDown={onSearchKeyDown} />
      <div className="flex min-w-0 items-center gap-2 max-md:-mx-3 max-md:overflow-x-auto max-md:px-3 max-md:[scrollbar-width:none] md:contents">
        <Button size="sm" icon={FunnelIcon} className="md:hidden" onClick={() => setSheetOpen(true)}>
          Filters
        </Button>
        {filters.map((filter, index) => (
          <Chip
            key={`${filter.field}-${index}`}
            label={fieldsById[filter.field]?.name}
            value={describeFilterValue(filter, fieldsById[filter.field], fieldsById)}
            open={editing?.field === filter.field && editing.index === index}
            removeLabel={`Remove the ${fieldsById[filter.field]?.name} filter`}
            onRemove={() => actions.removeFilter(filter)}
            onClick={(event) => setEditing({ field: filter.field, index, anchor: event.currentTarget.parentElement })}
          />
        ))}
        {suggested.map((id) => (
          <Chip
            key={id}
            label={fieldsById[id].name}
            open={editing?.field === id}
            className="max-md:hidden"
            onClick={(event) => setEditing({ field: id, anchor: event.currentTarget.parentElement })}
          />
        ))}
        {filters.length > 0 && <TextButton onClick={actions.clearFilters}>Clear</TextButton>}
        {extra}
        <span className="flex-1 max-md:hidden" />
        <Button
          ref={viewButtonRef}
          size="sm"
          aria-haspopup="menu"
          aria-expanded={viewMenuOpen}
          className={viewMenuOpen ? "!border-accent shadow-[0_0_0_3px_var(--accent-ghost)]" : undefined}
          onClick={(event) => onViewMenu(event.currentTarget)}
        >
          View
          <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
      {editing && (
        <Popup key={editing.field ?? "add"} anchor={editing.anchor} onClose={close}>
          {editing.field ? (
            <FilterEditor listView={listView} field={fieldsById[editing.field]} onDone={close} />
          ) : (
            <AddFilterMenu fields={listView.fields} onPick={(field) => setEditing({ ...editing, field: field.id })} />
          )}
        </Popup>
      )}
      {sheetOpen && <FiltersSheet listView={listView} onClose={() => setSheetOpen(false)} />}
    </div>
  );
});

export default FilterBar;
