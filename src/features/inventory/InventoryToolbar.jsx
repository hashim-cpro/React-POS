import { forwardRef } from "react";
import { ArrowDownTrayIcon, ArrowUpTrayIcon, Bars4Icon, PlusIcon, Squares2X2Icon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import SearchField from "../../components/SearchField";
import SegmentedControl from "../../components/SegmentedControl";
import Select from "../../components/Select";
import Toolbar from "../../components/Toolbar";
import PriceRangeFilter from "./PriceRangeFilter";
import { STOCK_STATUSES } from "./stock";

const STOCK_OPTIONS = [
  { value: "all", label: "Stock: all" },
  ...Object.entries(STOCK_STATUSES).map(([value, { label }]) => ({ value, label: `Stock: ${label.toLowerCase()}` })),
];

const VIEWS = [
  { value: "list", icon: Bars4Icon },
  { value: "grid", icon: Squares2X2Icon },
];

const InventoryToolbar = forwardRef(function InventoryToolbar({ filters, categories, view, onViewChange, onImport, onExport, onAdd }, searchRef) {
  return (
    <Toolbar>
      <SearchField ref={searchRef} placeholder="Search name, SKU or category" aria-label="Search products" className="max-w-[520px] basis-full md:basis-[320px] md:flex-1" {...filters.field("query")} />
      <Select size="sm" options={categories} placeholder="Category: all" aria-label="Category" {...filters.field("category")} />
      <Select size="sm" options={STOCK_OPTIONS} aria-label="Stock" {...filters.field("stockStatus")} />
      <PriceRangeFilter minField={filters.field("minPrice")} maxField={filters.field("maxPrice")} />
      <span className="flex-1" />
      <SegmentedControl label="View" options={VIEWS} value={view} onChange={onViewChange} />
      <Button size="sm" icon={ArrowDownTrayIcon} onClick={onImport}>
        Import
      </Button>
      <Button size="sm" icon={ArrowUpTrayIcon} onClick={onExport}>
        Export
      </Button>
      <Button variant="primary" size="sm" icon={PlusIcon} shortcut={shortcuts.newItem} onClick={onAdd}>
        New product
      </Button>
    </Toolbar>
  );
});

export default InventoryToolbar;
