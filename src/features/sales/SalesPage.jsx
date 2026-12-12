import { useCallback, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import Overlay from "../../components/Overlay";
import Page from "../../components/Page";
import useAutoFocus from "../../hooks/useAutoFocus";
import useMediaQuery from "../../hooks/useMediaQuery";
import useSearchFocus from "../../hooks/useSearchFocus";
import useShortcut from "../../hooks/useShortcut";
import useToast from "../../hooks/useToast";
import { formatMoney } from "../../lib/format";
import TopBarActions from "../../layout/TopBarActions";
import BillTypeSwitch from "./BillTypeSwitch";
import CartBar from "./CartBar";
import CartPanel from "./CartPanel";
import { checkout, moveSelection, selectCartSummary, selectSelectedLineId } from "./cartSlice";
import { paymentMethodLabel } from "./paymentMethods";
import ProductFinder from "./ProductFinder";
import ReceiptDialog from "./ReceiptDialog";
import { voidSale } from "./salesSlice";
import useCartActions from "./useCartActions";

const WIDE = "(min-width: 840px)";

const completionMessage = (sale, change) => {
  const methods = [...new Set(sale.payments.map((payment) => paymentMethodLabel(payment.method).toLowerCase()))].join(" + ");
  const changeNote = change > 0 ? ` · change ${formatMoney(change)}` : "";
  return `Sale completed · ${formatMoney(sale.total)} ${methods}${changeNote}`;
};

export default function SalesPage() {
  const dispatch = useDispatch();
  const showToast = useToast();
  const wide = useMediaQuery(WIDE);
  const { count } = useSelector(selectCartSummary);
  const selectedId = useSelector(selectSelectedLineId);
  const { removeLine } = useCartActions();
  const searchRef = useRef(null);
  const [paying, setPaying] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const focusSearch = useCallback(() => searchRef.current?.focus(), []);

  useAutoFocus(searchRef);
  useSearchFocus(searchRef);
  useShortcut(shortcuts.primaryAction, () => {
    if (!count) return;
    setPaying(true);
    setCartOpen(true);
  });
  useShortcut([shortcuts.previousLine, shortcuts.nextLine], (_, combo) => dispatch(moveSelection(combo === shortcuts.nextLine ? 1 : -1)));
  useShortcut(shortcuts.removeLine, () => selectedId && removeLine(selectedId));

  const complete = (payments, change) => {
    const sale = dispatch(checkout(payments));
    setPaying(false);
    setCartOpen(false);
    showToast({
      message: completionMessage(sale, change),
      actions: [
        { label: "Receipt", shortcut: shortcuts.printReceipt, onClick: () => setReceipt(sale) },
        { label: "Undo", shortcut: shortcuts.undo, onClick: () => dispatch(voidSale(sale)) },
      ],
    });
    focusSearch();
  };

  const cart = (
    <CartPanel paying={paying} onPayingChange={setPaying} onComplete={complete} onClose={wide ? undefined : () => setCartOpen(false)} />
  );

  return (
    <Page className="lg:min-h-0">
      <TopBarActions>
        <BillTypeSwitch withShortcut className="hidden md:flex" />
      </TopBarActions>
      <BillTypeSwitch className="flex md:hidden" />
      <div className="grid flex-1 gap-4 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_var(--size-cart)] 2xl:grid-cols-[minmax(0,1fr)_var(--size-cart-wide)]">
        <ProductFinder ref={searchRef} onAdded={() => setPaying(false)} />
        {wide && <div className="flex min-h-0">{cart}</div>}
      </div>
      {!wide && <CartBar onOpen={() => setCartOpen(true)} />}
      {!wide && cartOpen && (
        <Overlay
          label="Current sale"
          onClose={() => setCartOpen(false)}
          className="items-stretch justify-end md:p-2"
          panelClassName="flex h-full w-full md:max-w-[400px]"
        >
          {cart}
        </Overlay>
      )}
      {receipt && <ReceiptDialog sale={receipt} onClose={() => setReceipt(null)} />}
    </Page>
  );
}
