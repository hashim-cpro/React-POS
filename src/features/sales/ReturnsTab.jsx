import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowUturnLeftIcon, QrCodeIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import EmptyState from "../../components/EmptyState";
import SearchField from "../../components/SearchField";
import useAutoFocus from "../../hooks/useAutoFocus";
import useSearchFocus from "../../hooks/useSearchFocus";
import useShortcut from "../../hooks/useShortcut";
import useToast from "../../hooks/useToast";
import { formatMoney } from "../../lib/format";
import { selectProducts } from "../inventory/inventorySlice";
import BillSummary from "./BillSummary";
import { creditApplied } from "./cartSlice";
import { PAYMENT_METHODS } from "./paymentMethods";
import focusField from "./focusField";
import { findByCode } from "./productLookup";
import RefundPanel from "./RefundPanel";
import ReturnLineRow from "./ReturnLineRow";
import { billNumber, findBill, recordReturn, selectSales, voidSale } from "./salesSlice";
import TableFrame from "./TableFrame";
import TableHead from "./TableHead";
import useReceiptPrinter from "./useReceiptPrinter";
import useReturnDraft from "./useReturnDraft";
import useScanner from "./useScanner";

const COLUMNS = [
  { label: "Product" },
  { label: "Sold", align: "right" },
  { label: "Return", align: "right" },
  { label: "Price", align: "right" },
  { label: "Refund", align: "right" },
];

const ACCOUNT_METHOD = { value: "credit", label: "To account", shortcut: "3" };

export default function ReturnsTab() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state } = useLocation();
  const showToast = useToast();
  const sales = useSelector(selectSales);
  const products = useSelector(selectProducts);
  const draft = useReturnDraft();
  const inputRef = useRef(null);
  const refocus = () => focusField(inputRef);
  const { print, receipt } = useReceiptPrinter(refocus);
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState("cash");
  const methods = [...PAYMENT_METHODS.slice(0, 2), ...(draft.bill?.partyId ? [ACCOUNT_METHOD] : [])];

  useAutoFocus(inputRef);
  useSearchFocus(inputRef);

  const lookup = (raw) => {
    setQuery("");
    const sale = findBill(sales.filter((record) => record.type !== "return"), raw);
    if (sale) {
      draft.loadBill(sale, sales);
      setMethod("cash");
      return;
    }
    const product = findByCode(products, raw);
    if (!product) showToast({ tone: "error", message: `No bill or product matches “${raw.trim()}”.` });
    else if (!draft.addProduct(product)) showToast({ tone: "error", message: `${product.name} isn't on bill ${billNumber(draft.bill)}.` });
  };

  useScanner(lookup);

  useEffect(() => {
    const sale = sales.find((record) => record.id === state?.bill);
    if (!sale) return;
    draft.loadBill(sale, sales);
    navigate(".", { replace: true, state: null });
  }, [state, sales, draft, navigate]);

  const finish = (refundMethod) => {
    const bill = dispatch(recordReturn({ sale: draft.bill, lines: draft.chosen, method: refundMethod }));
    if (!bill) return null;
    draft.reset();
    setMethod("cash");
    return bill;
  };

  const refund = () => {
    if (!draft.count) return;
    const bill = finish(method);
    if (!bill) return;
    print(bill);
    showToast({
      message: `Refund recorded · ${formatMoney(-bill.total)} ${methods.find((option) => option.value === method).label.toLowerCase()}`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => dispatch(voidSale(bill)) }],
    });
    refocus();
  };

  const swap = () => {
    if (!draft.count) return;
    const bill = finish("swap");
    if (!bill) return;
    dispatch(creditApplied({ amount: -bill.total, number: bill.number }));
    showToast({ message: `Return ${billNumber(bill)} · ${formatMoney(-bill.total)} credit on the new sale` });
    navigate("/sales");
  };

  useShortcut([shortcuts.primaryAction, shortcuts.charge], refund);
  useShortcut(shortcuts.swapReturn, swap);
  useShortcut(
    methods.map((option) => option.shortcut),
    (_, key) => setMethod(methods.find((option) => option.shortcut === key).value)
  );

  return (
    <div className="flex flex-1 flex-col gap-4 lg:min-h-0 lg:flex-row">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <SearchField
          ref={inputRef}
          size="lg"
          icon={QrCodeIcon}
          placeholder="Scan a receipt or product, or type a bill number"
          aria-label="Find a bill or product to return"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || !query.trim()) return;
            event.preventDefault();
            lookup(query);
          }}
        />
        {draft.bill && <BillSummary sale={draft.bill} onReturnAll={draft.returnAll} onClear={draft.reset} />}
        {draft.lines.length ? (
          <TableFrame label="Items to return">
            <TableHead columns={COLUMNS} />
            <tbody>
              {draft.lines.map((line) => (
                <ReturnLineRow key={line.id} line={line} onQuantity={draft.setQuantity} />
              ))}
            </tbody>
          </TableFrame>
        ) : (
          <EmptyState icon={ArrowUturnLeftIcon} title="Refund or swap" className="rounded-lg border bg-surface shadow-card">
            Scan the receipt barcode or type the bill number to return items from it. Scan a product to return it without a receipt.
          </EmptyState>
        )}
      </div>
      <div className="flex min-h-0 shrink-0 lg:w-[360px] xl:w-cart 2xl:w-cart-wide">
        <RefundPanel count={draft.count} total={draft.total} methods={methods} method={method} onMethodChange={setMethod} onRefund={refund} onSwap={swap} />
      </div>
      {receipt}
    </div>
  );
}
