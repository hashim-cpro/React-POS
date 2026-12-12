import { useState } from "react";
import { ArrowsUpDownIcon, FunnelIcon } from "@heroicons/react/24/outline";
import Card from "../../components/Card";
import FormField from "../../components/FormField";
import Select from "../../components/Select";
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

export default function InventoryFilters({ form, categories, sort, onSort }) {
  const [showFilters, setShowFilters] = useState(false);
  const [showSort, setShowSort] = useState(false);

  return (
    <div className="flex flex-col gap-4 mb-4">
      <div className="flex gap-2">
        <ToggleButton active={showFilters} onClick={() => setShowFilters(!showFilters)}>
          <FunnelIcon className="h-5 w-5 mr-2" />
          Filters
        </ToggleButton>
        <ToggleButton active={showSort} onClick={() => setShowSort(!showSort)}>
          <ArrowsUpDownIcon className="h-5 w-5 mr-2" />
          Sort
        </ToggleButton>
      </div>

      {showFilters && (
        <Card className="p-4 space-y-4">
          <FormField label="Category" layout="filter" as={Select} options={categories} placeholder="All Categories" {...form.field("category")} />
          <FormField label="Stock Status" layout="filter" as={Select} options={STOCK_OPTIONS} {...form.field("stockStatus")} />
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Min Price" layout="filter" type="number" placeholder="Min" {...form.field("minPrice")} />
            <FormField label="Max Price" layout="filter" type="number" placeholder="Max" {...form.field("maxPrice")} />
          </div>
        </Card>
      )}

      {showSort && (
        <Card className="p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SORT_OPTIONS.map(({ key, label }) => (
              <ToggleButton key={key} active={sort.key === key} onClick={() => onSort(key)}>
                {label}
                {sort.key === key && <span className="ml-1">{sort.direction === "asc" ? "↑" : "↓"}</span>}
              </ToggleButton>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
