import { useCallback, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { shortcuts } from "../../app/shortcuts";
import Badge from "../../components/Badge";
import KeyCombo from "../../components/KeyCombo";
import TextField from "../../components/TextField";
import useAutoFocus from "../../hooks/useAutoFocus";
import useShortcut from "../../hooks/useShortcut";
import useToast from "../../hooks/useToast";
import createId from "../../lib/id";
import { countLabel, formatMoney } from "../../lib/format";
import TopBarActions from "../../layout/TopBarActions";
import { selectProducts } from "../inventory/inventorySlice";
import BillDateField from "./BillDateField";
import { billTotal, emptyDraft, hasContent, lineFromProduct, restockQuantity } from "./purchaseBill";
import PurchaseGrid from "./PurchaseGrid";
import PurchaseTotals from "./PurchaseTotals";
import { saveBill, undoBill } from "./purchasesSlice";
import SupplierField from "./SupplierField";
import useLineEntry from "./useLineEntry";
import usePurchaseDraft from "./usePurchaseDraft";

const mergeLine = (lines, line) => {
  const same = line.productId && lines.find((existing) => existing.productId === line.productId);
  if (!same) return [...lines, { ...line, id: createId("line") }];
  return lines.map((existing) => (existing === same ? { ...existing, ...line, id: existing.id, quantity: Number(existing.quantity) + line.quantity } : existing));
};

const reopenedDraft = (draft, bill) => ({
  ...draft,
  lines: draft.lines.map((line, index) => (line.isNew ? { ...line, isNew: false, productId: bill.lines[index].productId, lastCost: bill.lines[index].cost } : line)),
});

const focusedLineId = () => document.activeElement?.closest?.("[data-line-id]")?.dataset.lineId;

export default function PurchaseBillScreen() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const showToast = useToast();
  const products = useSelector(selectProducts);
  const { draft, change, replace, changeLine } = usePurchaseDraft();
  const supplierRef = useRef(null);
  const lineEntry = useLineEntry({ onAdd: (line) => change({ lines: mergeLine(draft.lines, line) }) });
  const { productRef } = lineEntry;
  const focusProduct = useCallback(() => productRef.current?.focus(), [productRef]);
  useAutoFocus(supplierRef);

  const restock = location.state?.restock;
  useEffect(() => {
    if (!restock) return;
    const wanted = products.filter((product) => restock.includes(product.id));
    change({ lines: wanted.reduce((lines, product) => mergeLine(lines, lineFromProduct(product, { quantity: restockQuantity(product) })), draft.lines) });
    navigate(location.pathname, { replace: true, state: null });
  }, [restock]); // eslint-disable-line react-hooks/exhaustive-deps

  const removeLine = (id) => {
    const index = draft.lines.findIndex((line) => line.id === id);
    if (index === -1) return;
    const removed = draft.lines[index];
    change({ lines: draft.lines.filter((line) => line.id !== id) });
    focusProduct();
    showToast({
      message: `Removed ${removed.name}`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => change({ lines: [...draft.lines.slice(0, index), removed, ...draft.lines.slice(index)] }) }],
    });
  };

  const save = () => {
    if (!draft.lines.length) {
      showToast({ tone: "error", message: "Add at least one line before saving the purchase." });
      focusProduct();
      return;
    }
    if (!draft.supplier.trim()) {
      showToast({ tone: "error", message: "Add the supplier's name before saving the purchase." });
      supplierRef.current?.focus();
      return;
    }
    if (draft.lines.some((line) => !(Number(line.quantity) > 0))) {
      showToast({ tone: "error", message: "Every line needs a quantity of at least 1." });
      return;
    }
    const saved = draft;
    const bill = dispatch(saveBill({ ...draft, supplier: draft.supplier.trim() }));
    if (!bill) return;
    replace(emptyDraft(bill.supplier));
    focusProduct();
    showToast({
      message: `Saved purchase from ${bill.supplier} · ${countLabel(bill.lines.length, "line")} · ${formatMoney(billTotal(bill))}`,
      actions: [
        {
          label: "Undo",
          shortcut: shortcuts.undo,
          onClick: () => {
            dispatch(undoBill(bill));
            replace(reopenedDraft(saved, bill));
          },
        },
      ],
    });
  };

  useShortcut(shortcuts.primaryAction, save);
  useShortcut(shortcuts.saveDraft, () => {
    change({});
    showToast({ message: "Draft saved. It stays here until you save the purchase." });
  });
  useShortcut(shortcuts.focusSupplier, () => supplierRef.current?.focus());
  useShortcut(shortcuts.removePurchaseLine, () => removeLine(focusedLineId() ?? draft.lines.at(-1)?.id));

  return (
    <div className="grid flex-1 gap-4 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_360px] 2xl:grid-cols-[minmax(0,1fr)_var(--size-cart-wide)]">
      <TopBarActions>
        {hasContent(draft) && (
          <Badge tone="info" className="hidden md:inline-flex">
            Draft · autosaved
          </Badge>
        )}
      </TopBarActions>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
          <SupplierField ref={supplierRef} value={draft.supplier} onChange={(supplier) => change({ supplier })} onDone={focusProduct} />
          <TextField label="Invoice no." autoComplete="off" value={draft.invoiceNo} onChange={(event) => change({ invoiceNo: event.target.value })} />
          <BillDateField value={draft.date} onChange={(date) => change({ date })} />
        </div>
        <PurchaseGrid lines={draft.lines} lineEntry={lineEntry} onChangeLine={changeLine} onRemoveLine={removeLine} />
        <p className="flex flex-wrap items-center gap-1.5 font-sans text-caption text-text-muted touch:hidden">
          Type product → <KeyCombo combo="Tab" /> qty → <KeyCombo combo="Tab" /> cost → <KeyCombo combo="Enter" /> next line. A scan adds a line with qty 1 and the last cost.
          <KeyCombo combo={shortcuts.removePurchaseLine} /> removes a line.
        </p>
      </div>
      <PurchaseTotals draft={draft} onChange={change} onSave={save} />
    </div>
  );
}
