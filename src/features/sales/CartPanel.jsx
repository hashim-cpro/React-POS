import { useState } from "react";
import { useSelector } from "react-redux";
import { BuildingStorefrontIcon, ShoppingCartIcon, TrashIcon, XMarkIcon } from "@heroicons/react/24/outline";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import CartLine from "./CartLine";
import { selectBillType, selectCartLines, selectCartSummary, selectSelectedLineId } from "./cartSlice";
import ChargePanel from "./ChargePanel";
import { PAYMENT_METHODS } from "./paymentMethods";
import PaymentStep from "./PaymentStep";
import useCartActions from "./useCartActions";

export default function CartPanel({ paying, onPayingChange, onComplete, onClose }) {
  const lines = useSelector(selectCartLines);
  const { total, count } = useSelector(selectCartSummary);
  const billType = useSelector(selectBillType);
  const selectedId = useSelector(selectSelectedLineId);
  const { clear } = useCartActions();
  const [method, setMethod] = useState(PAYMENT_METHODS[0].value);

  return (
    <section
      aria-label="Current sale"
      className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border bg-surface shadow-card contrast:border-border"
    >
      <header className="flex items-center gap-2 border-b px-4 py-3">
        <h2 className="font-sans text-title-3 text-text">Current sale</h2>
        {count > 0 && (
          <Badge tone="accent" dot={false}>
            {count} {count === 1 ? "item" : "items"}
          </Badge>
        )}
        <div className="ml-auto flex items-center gap-1">
          {count > 0 && !paying && (
            <Button variant="ghost" size="sm" icon={TrashIcon} onClick={clear}>
              Clear
            </Button>
          )}
          {onClose && <Button variant="ghost" size="sm" icon={XMarkIcon} aria-label="Close sale" onClick={onClose} />}
        </div>
      </header>
      {billType === "wholesale" && (
        <p className="flex items-center gap-2 bg-wholesale-soft px-4 py-2 font-sans text-caption font-semibold text-wholesale">
          <BuildingStorefrontIcon className="h-4 w-4" aria-hidden="true" />
          Wholesale prices
        </p>
      )}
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
      {paying ? (
        <PaymentStep total={total} method={method} onMethodChange={setMethod} onBack={() => onPayingChange(false)} onComplete={onComplete} />
      ) : (
        <ChargePanel method={method} onMethodChange={setMethod} onCharge={() => onPayingChange(true)} />
      )}
    </section>
  );
}
