import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Bars4Icon, Squares2X2Icon } from "@heroicons/react/24/outline";
import Button from "../../components/Button";
import Card from "../../components/Card";
import CardBody from "../../components/CardBody";
import CardHeader from "../../components/CardHeader";
import Input from "../../components/Input";
import Page from "../../components/Page";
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
  { id: "table", title: "Table view", icon: Bars4Icon },
  { id: "card", title: "Card view", icon: Squares2X2Icon },
];

export default function InventoryPage() {
  const products = useSelector(selectProducts);
  const filters = useForm(INITIAL_FILTERS);
  const [sort, toggleSort] = useSort("name");
  const [view, setView] = useState("card");
  const editor = useModal();
  const importer = useModal();

  const categories = useMemo(() => unique(products.map((product) => product.category)), [products]);
  const visibleProducts = useMemo(
    () => sortRecords(filterProducts(products, filters.values), sort),
    [products, filters.values, sort]
  );

  return (
    <Page>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => importer.open()}>
            Import Excel
          </Button>
          <Button variant="secondary" onClick={() => exportProducts(products)}>
            Export Excel
          </Button>
          <Button onClick={() => editor.open()}>Add Product</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <Input placeholder="Search products..." className="flex-grow" {...filters.field("query")} />
              <div className="flex gap-2">
                {VIEWS.map(({ id, title, icon: Icon }) => (
                  <ToggleButton key={id} active={view === id} onClick={() => setView(id)} title={title}>
                    <Icon className="h-5 w-5" />
                  </ToggleButton>
                ))}
              </div>
            </div>
            <InventoryFilters form={filters} categories={categories} sort={sort} onSort={toggleSort} />
          </div>
        </CardHeader>
        <CardBody>
          {view === "table" ? (
            <ProductTable products={visibleProducts} onEdit={editor.open} />
          ) : (
            <ProductGrid products={visibleProducts} onEdit={editor.open} />
          )}
        </CardBody>
      </Card>

      {editor.isOpen && <ProductFormModal product={editor.record} onClose={editor.close} />}
      {importer.isOpen && <ImportProductsModal onClose={importer.close} />}
    </Page>
  );
}
