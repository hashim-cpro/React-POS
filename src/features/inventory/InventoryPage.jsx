import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { shortcuts } from "../../app/shortcuts";
import Page from "../../components/Page";
import useAutoFocus from "../../hooks/useAutoFocus";
import useForm from "../../hooks/useForm";
import useModal from "../../hooks/useModal";
import useSearchFocus from "../../hooks/useSearchFocus";
import useShortcut from "../../hooks/useShortcut";
import useSort from "../../hooks/useSort";
import { unique } from "../../lib/math";
import sortRecords from "../../lib/sort";
import ImportProductsDialog from "./ImportProductsDialog";
import InventoryToolbar from "./InventoryToolbar";
import { selectProducts } from "./inventorySlice";
import ProductDrawer from "./ProductDrawer";
import ProductGrid from "./ProductGrid";
import { INITIAL_FILTERS, filterProducts } from "./productFilters";
import { exportProducts } from "./productSpreadsheet";
import ProductTable from "./ProductTable";
import ProductTile from "./ProductTile";

export default function InventoryPage() {
  const products = useSelector(selectProducts);
  const { state } = useLocation();
  const navigate = useNavigate();
  const filters = useForm(INITIAL_FILTERS);
  const [sort, toggleSort] = useSort("name");
  const [view, setView] = useState("list");
  const editor = useModal();
  const importer = useModal();
  const searchRef = useRef(null);
  useAutoFocus(searchRef);
  useSearchFocus(searchRef);
  useShortcut(shortcuts.newItem, () => editor.open());

  useEffect(() => {
    if (state?.intent !== "new") return;
    editor.open();
    navigate(".", { replace: true, state: null });
  }, [state, editor, navigate]);

  const categories = useMemo(() => unique(products.map((product) => product.category)), [products]);
  const visibleProducts = useMemo(() => sortRecords(filterProducts(products, filters.values), sort), [products, filters.values, sort]);

  return (
    <Page>
      <InventoryToolbar
        ref={searchRef}
        filters={filters}
        categories={categories}
        view={view}
        onViewChange={setView}
        onImport={() => importer.open()}
        onExport={() => exportProducts(products)}
        onAdd={() => editor.open()}
      />
      {view === "list" ? (
        <ProductTable products={visibleProducts} query={filters.values.query} sort={sort} onSort={toggleSort} onOpen={editor.open} />
      ) : (
        <ProductGrid
          products={visibleProducts}
          emptyMessage="No products match. Clear the search or filters, or add a new product."
          renderTile={(product) => (
            <ProductTile key={product.id} product={product} price={product.retailPrice} query={filters.values.query} onSelect={editor.open} />
          )}
        />
      )}
      {editor.isOpen && <ProductDrawer product={editor.record} onClose={editor.close} />}
      {importer.isOpen && <ImportProductsDialog onClose={importer.close} />}
    </Page>
  );
}
