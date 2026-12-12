import { useState } from "react";
import { ArrowsUpDownIcon, FunnelIcon } from "@heroicons/react/24/outline";
import FormField from "../../components/FormField";
import Select from "../../components/Select";
import SortIndicator from "../../components/SortIndicator";
import ToggleButton from "../../components/ToggleButton";
import { STOCK_STATUSES } from "./stock";

const STOCK_OPTIONS = [
  { value: "all", label: "All" },
  ...Object.entries(STOCK_STATUSES).map(([value, { label }]) => ({ value, label })),
];

const SORT_OPTIONS = [
  { key: "name", label: "Name" },
  { key: "retailPrice", label: "Price" },
  { key: "quantity", label: "Stock" },
  { key: "category", label: "Category" },
];

const PANELS = [
  { id: "filters", label: "Filters", icon: FunnelIcon },
  { id: "sort", label: "Sort", icon: ArrowsUpDownIcon },
];

export default function InventoryFilters({ form, categories, sort, onSort }) {
  const [panel, setPanel] = useState(null);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {PANELS.map(({ id, label, icon }) => (
          <ToggleButton key={id} icon={icon} active={panel === id} onClick={() => setPanel(panel === id ? null : id)}>
            {label}
          </ToggleButton>
        ))}
      </div>

      {panel === "filters" && (
        <div className="grid gap-4 rounded-card bg-surface-muted p-4 sm:grid-cols-2 lg:grid-cols-4">
          <FormField label="Category" as={Select} options={categories} placeholder="All Categories" {...form.field("category")} />
          <FormField label="Stock Status" as={Select} options={STOCK_OPTIONS} {...form.field("stock")} />
          <FormField label="Min Price" type="number" min="0" placeholder="Min" {...form.field("minPrice")} />
          <FormField label="Max Price" type="number" min="0" placeholder="Max" {...form.field("maxPrice")} />
        </div>
      )}

      {panel === "sort" && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SORT_OPTIONS.map(({ key, label }) => (
            <ToggleButton key={key} active={sort.key === key} onClick={() => onSort(key)}>
              {label}
              {sort.key === key && <SortIndicator active direction={sort.direction} />}
            </ToggleButton>
          ))}
        </div>
      )}
    </div>
  );
}
