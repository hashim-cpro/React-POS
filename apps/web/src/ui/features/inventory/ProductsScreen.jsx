import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowDownTrayIcon, ArrowUpTrayIcon, PlusIcon, PrinterIcon, TrashIcon, TruckIcon } from "@heroicons/react/24/outline";
import { appConfig } from "../../../lib/appConfig";
import { listShortcuts, shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import useShellBreakpoint from "../../layout/useShellBreakpoint";
import useShortcut from "../../hooks/useShortcut";
import useToast from "../../hooks/useToast";
import cx from "../../../lib/cx";
import { comboLabels } from "../../../lib/keys";
import { formatAmount } from "../../../lib/format";
import { sumBy } from "../../../lib/math";
import { selectIsSyncing } from "../auth/authSlice";
import { selectBills } from "../purchases/purchasesSlice";
import { selectSales } from "../sales/salesSlice";
import ListView from "../views/ListView";
import useListView from "../views/useListView";
import AdjustStockDialog from "./AdjustStockDialog";
import ChangeCategoryDialog from "./ChangeCategoryDialog";
import ImportProductsDialog from "./ImportProductsDialog";
import InventorySummary from "./InventorySummary";
import { inventoryList } from "./inventoryList";
import { inventoryContext } from "./inventoryStats";
import { productRemoved, productRestored } from "../../../engine";
import { selectProducts } from "./inventorySlice";
import LabelsDialog from "./LabelsDialog";
import ProductDrawer from "./ProductDrawer";
import ProductName from "./ProductName";
import ProductTile from "./ProductTile";
import { stockStatus } from "./stock";

const NEW_PRODUCT = { product: null, focus: "name" };

const FOOT_HINT = [
  { combos: [listShortcuts.rowUp, listShortcuts.rowDown], label: "move" },
  { combos: [listShortcuts.selectRow], label: "select" },
  { combos: [listShortcuts.openRow], label: "open" },
  { combos: [listShortcuts.adjustStock], label: "adjust stock" },
];

const stockValue = (products) => sumBy(products, (product) => Math.max(0, product.quantity) * product.purchaseRate);

const groupMeta = (products) => {
  const low = products.filter((product) => stockStatus(product) === "lowStock").length;
  const out = products.filter((product) => stockStatus(product) === "outOfStock").length;
  return [`${products.length} ${products.length === 1 ? "product" : "products"}`, low && `${low} low`, out && `${out} out`, `stock value ${formatAmount(stockValue(products))}`]
    .filter(Boolean)
    .join(" · ");
};

export default function ProductsScreen() {
  const dispatch = useDispatch();
  const showToast = useToast();
  const navigate = useNavigate();
  const { state } = useLocation();
  const products = useSelector(selectProducts);
  const sales = useSelector(selectSales);
  const bills = useSelector(selectBills);
  const syncing = useSelector(selectIsSyncing);
  const wide = useShellBreakpoint("xl");
  const searchRef = useRef(null);
  const [editor, setEditor] = useState(() => (state?.intent === "new" ? NEW_PRODUCT : null));
  const [dialog, setDialog] = useState(null);
  const context = useMemo(() => inventoryContext(sales, bills), [sales, bills]);
  const listView = useListView(inventoryList, products, context);
  const { query } = listView;

  const closeEditor = useCallback(() => {
    setEditor(null);
    searchRef.current?.focus();
  }, []);
  const closeDialog = () => setDialog(null);
  const openNew = useCallback(() => setEditor(NEW_PRODUCT), []);

  useShortcut(shortcuts.newItem, openNew);
  useShortcut(listShortcuts.importRows, () => setDialog({ kind: "import" }));

  useEffect(() => {
    if (state?.intent === "new") navigate(".", { replace: true, state: null });
  }, [state, navigate]);

  const remove = (targets, clearSelection) => {
    targets.forEach((product) => dispatch(productRemoved(product.id)));
    clearSelection?.();
    showToast({
      message: targets.length === 1 ? `Deleted ${targets[0].name}` : `Deleted ${targets.length} products`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => [...targets].reverse().forEach((product) => dispatch(productRestored(product))) }],
    });
  };

  const cells = useMemo(
    () => ({
      product: (product) => <ProductName name={product.name} query={query} lines={1} />,
    }),
    [query]
  );

  const bulkActions = (rows, clear) => [
    { label: "Adjust stock", onClick: () => setDialog({ kind: "adjust", products: rows }) },
    { label: "Start purchase", icon: TruckIcon, onClick: () => navigate("/purchases", { state: { restock: rows.map((row) => row.id) } }) },
    { label: "Change category", onClick: () => setDialog({ kind: "category", products: rows }) },
    { label: "Labels", icon: PrinterIcon, onClick: () => setDialog({ kind: "labels", products: rows }) },
    { label: "Export", icon: ArrowUpTrayIcon, onClick: () => listView.actions.exportRows(rows) },
    { label: "Delete", icon: TrashIcon, tone: "danger", shortcut: listShortcuts.deleteRows, onClick: () => remove(rows, clear) },
  ];

  const editing = editor && (editor.product ? products.find((product) => product.id === editor.product.id) ?? null : null);
  const drawer = editor && <ProductDrawer key={editor.product?.id ?? "new"} product={editing} focus={editor.focus} inline={wide} onClose={closeEditor} />;

  return (
    <>
      <InventorySummary listView={listView} />
      <div className={cx("flex min-h-0 flex-1 flex-col gap-4", wide && editor && "@xl:grid @xl:grid-cols-[minmax(0,1fr)_340px]")}>
        <ListView
          listView={listView}
          searchRef={searchRef}
          cells={cells}
          renderTile={(product, active) => (
            <ProductTile key={product.id} product={product} price={product.retailPrice} query={query} active={active} onSelect={() => setEditor({ product, focus: "price" })} />
          )}
          onOpen={(product) => setEditor({ product, focus: "price" })}
          onDelete={remove}
          onAdjust={(product) => setDialog({ kind: "adjust", products: [product] })}
          bulkActions={bulkActions}
          groupMeta={groupMeta}
          footFigure={(rows) => (
            <span>
              Stock value at cost{" "}
              <b>
                {appConfig.currencySymbol}
                {formatAmount(stockValue(rows))}
              </b>
            </span>
          )}
          footHint={FOOT_HINT}
          status={syncing && !products.length ? "loading" : "ready"}
          emptyState={{
            title: "No products yet",
            meta: "Add your first product, or import a spreadsheet of them.",
            action: (
              <>
                <Button variant="primary" size="sm" icon={PlusIcon} shortcut={shortcuts.newItem} onClick={openNew}>
                  New product
                </Button>
                <Button size="sm" icon={ArrowDownTrayIcon} onClick={() => setDialog({ kind: "import" })}>
                  Import
                </Button>
              </>
            ),
          }}
          actions={
            <>
              <Button variant="ghost" size="sm" icon={ArrowDownTrayIcon} aria-label="Import from Excel" title={`Import from Excel (${comboLabels(listShortcuts.importRows).join(" ")})`} className="max-md:hidden" onClick={() => setDialog({ kind: "import" })} />
              <Button variant="primary" size="sm" icon={PlusIcon} shortcut={shortcuts.newItem} aria-label="New product" className="max-md:w-control-sm max-md:px-0 max-md:[&>:not(svg)]:hidden" onClick={openNew}>
                <span>New product</span>
              </Button>
            </>
          }
        />
        {wide && drawer}
      </div>
      {!wide && drawer}
      {dialog?.kind === "import" && <ImportProductsDialog onClose={closeDialog} />}
      {dialog?.kind === "adjust" && <AdjustStockDialog products={dialog.products} onClose={closeDialog} />}
      {dialog?.kind === "category" && <ChangeCategoryDialog products={dialog.products} onClose={closeDialog} />}
      {dialog?.kind === "labels" && <LabelsDialog products={dialog.products} onClose={closeDialog} />}
    </>
  );
}
