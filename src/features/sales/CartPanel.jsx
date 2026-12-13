import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ShoppingCartIcon, UserIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import SyncStatus from "../../layout/SyncStatus";
import CartLine from "./CartLine";
import { selectCartLines, selectCartSummary, selectCustomer, selectSelectedLineId } from "./cartSlice";
import ChargePanel from "./ChargePanel";
import PaymentStep from "./PaymentStep";
import { selectHeld, selectNextNumber } from "./salesSlice";

export default function CartPanel({ payment, focusMode, keysEnabled, onCustomer, onClose }) {
  const lines = useSelector(selectCartLines);
  const { total } = useSelector(selectCartSummary);
  const selectedId = useSelector(selectSelectedLineId);
  const customer = useSelector(selectCustomer);
  const held = useSelector(selectHeld);
  const number = useSelector(selectNextNumber);

  return (
    <section aria-label="Current sale" className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border bg-surface shadow-card">
      <header className="flex items-center gap-2 border-b px-4 py-3.5">
        <h3 className="font-sans text-title-3 text-text">Sale #{number}</h3>
        {held.length > 0 && (
          <Link to="/sales/held" title="Held sales (Shift F8)" className="rounded-xs">
            <Badge tone="accent">{held.length} held</Badge>
          </Link>
        )}
        {focusMode ? (
          <span className="ml-auto">
            <SyncStatus />
          </span>
        ) : (
          <Button variant="ghost" size="sm" icon={UserIcon} shortcut={shortcuts.customer} onClick={onCustomer} className="ml-auto max-w-[50%]">
            <span className="truncate">{customer?.name ?? "Walk-in"}</span>
          </Button>
        )}
        {onClose && <Button variant="ghost" size="sm" icon={XMarkIcon} aria-label="Close sale" onClick={onClose} />}
      </header>
      <div role="grid" aria-label="Sale lines" className="min-h-0 flex-1 overflow-y-auto">
        {lines.map((line) => (
          <CartLine key={line.id} line={line} selected={line.id === selectedId} />
        ))}
        {lines.length === 0 && (
          <EmptyState icon={ShoppingCartIcon} title="No items yet">
            Scan a barcode or pick a product to start the sale.
          </EmptyState>
        )}
      </div>
      {payment.paying ? (
        <PaymentStep
          total={total}
          method={payment.method}
          customer={customer}
          keysEnabled={keysEnabled}
          onMethodChange={payment.chooseMethod}
          onBack={payment.back}
          onComplete={payment.complete}
        />
      ) : (
        <ChargePanel method={payment.method} onMethodChange={payment.chooseMethod} onCharge={payment.charge} />
      )}
    </section>
  );
}
