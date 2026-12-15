import { useCallback, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { shortcuts } from "../../app/shortcuts";
import useAutoFocus from "../../hooks/useAutoFocus";
import useMediaQuery from "../../hooks/useMediaQuery";
import useShellBreakpoint from "../../layout/useShellBreakpoint";
import useSearchFocus from "../../hooks/useSearchFocus";
import useToast from "../../hooks/useToast";
import TopBarActions from "../../layout/TopBarActions";
import { selectAppearance } from "../settings/appearanceSlice";
import BillTypeSwitch from "./BillTypeSwitch";
import CameraScanDialog from "./CameraScanDialog";
import CartBar from "./CartBar";
import CartPanel from "./CartPanel";
import CartSheet from "./CartSheet";
import { customerChanged, selectBillType, selectScannerSeen, selectSelectedLineId } from "./cartSlice";
import CustomerPicker from "./CustomerPicker";
import Favourites from "./Favourites";
import FindHints from "./FindHints";
import NewProductForCode from "./NewProductForCode";
import focusField from "./focusField";
import SaleSearchRow from "./SaleSearchRow";
import TillActions from "./TillActions";
import useCartActions from "./useCartActions";
import useCheckout from "./useCheckout";
import useReceiptPrinter from "./useReceiptPrinter";
import useNewSaleShortcuts from "./useNewSaleShortcuts";
import useSaleEntry from "./useSaleEntry";
import WholesaleBill from "./WholesaleBill";
import WholesaleHint from "./WholesaleHint";
import WholesaleLines from "./WholesaleLines";
import WholesaleTerms from "./WholesaleTerms";

const TOUCH = "(pointer: coarse)";

export default function NewSaleTab() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const showToast = useToast();
  const wide = useShellBreakpoint("lg");
  const touch = useMediaQuery(TOUCH);
  const wholesale = useSelector(selectBillType) === "wholesale";
  const scannerSeen = useSelector(selectScannerSeen);
  const selectedId = useSelector(selectSelectedLineId);
  const { focusMode } = useSelector(selectAppearance);
  const { removeLine, hold } = useCartActions();
  const searchRef = useRef(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [picker, setPicker] = useState(null);
  const [newCode, setNewCode] = useState(null);
  const [camera, setCamera] = useState(false);
  const refocus = useCallback(() => focusField(searchRef), []);
  const { print, receipt } = useReceiptPrinter(refocus);
  const overlayOpen = Boolean(picker || newCode || camera);

  const pickCustomer = (then) => setPicker({ then });
  const closePicker = () => {
    setPicker(null);
    refocus();
  };

  const payment = useCheckout({
    print,
    pickCustomer,
    refocus: () => {
      setCartOpen(false);
      refocus();
    },
  });

  const entry = useSaleEntry({
    inputRef: searchRef,
    enabled: !overlayOpen,
    onAdded: payment.back,
    onUnknownCode: (code) => {
      showToast({ tone: "error", message: `No product has the barcode ${code}. Add it now.` });
      setNewCode(code);
    },
  });

  const charge = () => {
    if (!wide) setCartOpen(true);
    if (!wholesale) payment.charge();
  };

  const holdSale = () => {
    hold();
    setCartOpen(false);
    refocus();
  };

  useAutoFocus(searchRef);
  useSearchFocus(searchRef);
  useNewSaleShortcuts({ enabled: !overlayOpen, focusMode, selectedId, charge, holdSale, pickCustomer, removeLine, print });

  const cartProps = { focusMode, keysEnabled: !overlayOpen, onClose: wide ? undefined : () => setCartOpen(false) };
  const cart = wholesale ? (
    <WholesaleBill onSave={payment.complete} onDraft={holdSale} onPickParty={() => pickCustomer()} {...cartProps} />
  ) : (
    <CartPanel payment={payment} onCustomer={() => pickCustomer()} {...cartProps} />
  );

  const tillActions = [
    { label: "Hold", shortcut: shortcuts.holdSale, onClick: holdSale },
    { label: "Customer", shortcut: shortcuts.customer, onClick: () => pickCustomer() },
    {
      label: "Discount",
      onClick: () => {
        entry.setQuery("%");
        requestAnimationFrame(() => searchRef.current?.setSelectionRange(0, 0));
        refocus();
      },
    },
    { label: "Return", onClick: () => navigate("/sales/returns") },
  ];

  return (
    <>
      <TopBarActions from="sm">
        <BillTypeSwitch />
      </TopBarActions>
      <div className="flex flex-1 gap-4 @max-lg:pb-20 @lg:min-h-0 focused:gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {wholesale && <WholesaleTerms onPickParty={() => pickCustomer()} />}
          <SaleSearchRow ref={searchRef} entry={entry} touch={touch} scannerSeen={scannerSeen} focusMode={focusMode} onCamera={() => setCamera(true)} />
          {wholesale ? (
            <>
              <WholesaleLines onEnter={refocus} />
              <WholesaleHint />
            </>
          ) : (
            <>
              {!focusMode && <FindHints title="Favourites" />}
              <div className="min-h-0 flex-1 overflow-y-auto p-0.5">
                <Favourites priceOf={entry.priceOf} onPick={(product) => entry.add(product, entry.quantity)} enabled={!overlayOpen} />
              </div>
            </>
          )}
          {focusMode && <TillActions actions={tillActions} />}
        </div>
        {wide && <div className="flex min-h-0 w-[360px] shrink-0 @xl:w-cart @2xl:w-cart-wide focused:w-[440px]">{cart}</div>}
      </div>
      {!wide && <CartBar label={wholesale ? "Review bill" : "Review & charge"} onOpen={() => setCartOpen(true)} />}
      {!wide && cartOpen && (
        <CartSheet label={wholesale ? "Wholesale bill" : "Current sale"} onClose={() => setCartOpen(false)}>
          {cart}
        </CartSheet>
      )}
      {picker && (
        <CustomerPicker
          wholesale={wholesale}
          onClose={closePicker}
          onPick={(party) => {
            dispatch(customerChanged(party));
            picker.then?.();
            closePicker();
          }}
        />
      )}
      {newCode && (
        <NewProductForCode
          code={newCode}
          onClose={() => {
            setNewCode(null);
            refocus();
          }}
        />
      )}
      {camera && (
        <CameraScanDialog
          onClose={() => setCamera(false)}
          onScan={(code) => {
            setCamera(false);
            entry.scan(code);
          }}
        />
      )}
      {receipt}
    </>
  );
}
