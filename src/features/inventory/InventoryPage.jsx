import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { ArrowDownTrayIcon, ArrowUpTrayIcon, Bars4Icon, PlusIcon, Squares2X2Icon } from "@heroicons/react/24/outline";
import Button from "../../components/Button";
import Card from "../../components/Card";
import Page from "../../components/Page";
import SearchInput from "../../components/SearchInput";
import ToggleButton from "../../components/ToggleButton";
import useForm from "../../hooks/useForm";
import useModal from "../../hooks/useModal";
import useSort from "../../hooks/useSort";
import { unique } from "../../lib/math";
import sortRecords from "../../lib/sort";
import ImportProductsModal from "./ImportProductsModal";
import InventoryFilters from "./InventoryFilters";
import { selectProducts } from "./inventorySlice";
import ProductFormModal from "./ProductFormModal";
import ProductGrid from "./ProductGrid";
import { INITIAL_FILTERS, filterProducts } from "./productFilters";
import { exportProducts } from "./productSpreadsheet";
import ProductTable from "./ProductTable";

const VIEWS = [
  { id: "table", label: "Table view", icon: Bars4Icon },
  { id: "grid", label: "Card view", icon: Squares2X2Icon },
];

export default function InventoryPage() {
  const products = useSelector(selectProducts);
  const filters = useForm(INITIAL_FILTERS);
  const [sort, toggleSort] = useSort("name");
  const [view, setView] = useState("grid");
  const editor = useModal();
  const importer = useModal();

  const categories = useMemo(() => unique(products.map((product) => product.category)), [products]);
  const visibleProducts = useMemo(
    () => sortRecords(filterProducts(products, filters.values), sort),
    [products, filters.values, sort]
  );

  return (
    <Page
      actions={
        <>
          <Button variant="secondary" icon={ArrowUpTrayIcon} onClick={() => importer.open()}>
            Import Excel
          </Button>
          <Button variant="secondary" icon={ArrowDownTrayIcon} onClick={() => exportProducts(products)}>
            Export Excel
          </Button>
          <Button icon={PlusIcon} onClick={() => editor.open()}>
            Add Product
          </Button>
        </>
      }
    >
      <Card>
        <div className="space-y-4">
          <div className="flex gap-2">
            <SearchInput placeholder="Search products..." {...filters.field("query")} />
            {VIEWS.map(({ id, label, icon }) => (
              <ToggleButton key={id} size="icon" icon={icon} aria-label={label} title={label} active={view === id} onClick={() => setView(id)} />
            ))}
          </div>
          <InventoryFilters form={filters} categories={categories} sort={sort} onSort={toggleSort} />
          {view === "table" ? (
            <ProductTable products={visibleProducts} sort={sort} onSort={toggleSort} onSelect={editor.open} />
          ) : (
            <ProductGrid products={visibleProducts} onSelect={editor.open} />
          )}
        </div>
      </Card>

      {editor.isOpen && <ProductFormModal product={editor.record} onClose={editor.close} />}
      {importer.isOpen && <ImportProductsModal onClose={importer.close} />}
    </Page>
  );
}
