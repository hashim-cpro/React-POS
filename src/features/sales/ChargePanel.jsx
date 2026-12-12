import { useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import Money from "../../components/Money";
import SegmentedControl from "../../components/SegmentedControl";
import { formatAmount, formatMoney } from "../../lib/format";
import { selectCartSummary } from "./cartSlice";
import { PAYMENT_METHODS } from "./paymentMethods";
import TotalsRow from "./TotalsRow";

export default function ChargePanel({ method, onMethodChange, onCharge }) {
  const { subtotal, discount, total, count } = useSelector(selectCartSummary);

  return (
    <div className="flex flex-col gap-1.5 border-t bg-surface-sunken p-4">
      <TotalsRow label={`Subtotal · ${count} ${count === 1 ? "item" : "items"}`} value={formatAmount(subtotal)} />
      {discount > 0 && <TotalsRow label="Discount" value={formatAmount(-discount)} tone="success" />}
      <div className="mb-2 mt-1 flex items-baseline justify-between">
        <span className="font-sans text-cart-label text-text">Total</span>
        <Money value={total} className="text-cart-xl text-text" />
      </div>
      <SegmentedControl label="Payment method" options={PAYMENT_METHODS} value={method} onChange={onMethodChange} block />
      <Button variant="primary" size="xl" block shortcut={shortcuts.primaryAction} disabled={count === 0} onClick={onCharge} className="mt-1.5">
        Charge {formatMoney(total)}
      </Button>
    </div>
  );
}
