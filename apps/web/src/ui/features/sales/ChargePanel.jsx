import { useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import SegmentedControl from "../../components/SegmentedControl";
import { countLabel, formatAmount, formatMoney } from "../../../lib/format";
import { selectCartSummary } from "./cartSlice";
import { PAYMENT_METHODS } from "./paymentMethods";
import TotalDue from "./TotalDue";
import TotalsRow from "./TotalsRow";

export default function ChargePanel({ method, onMethodChange, onCharge }) {
  const { subtotal, discount, partyDiscount, credit, total, count } = useSelector(selectCartSummary);
  const refund = total < 0;

  return (
    <div className="flex flex-col gap-1.5 border-t bg-surface-sunken p-4">
      <TotalsRow label={`Subtotal · ${countLabel(count, "item")}`} value={formatAmount(subtotal)} />
      {discount > 0 && <TotalsRow label="Discount" value={formatAmount(-discount)} tone="discount" />}
      {partyDiscount > 0 && <TotalsRow label="Party discount" value={formatAmount(-partyDiscount)} tone="discount" />}
      {credit > 0 && <TotalsRow label="Return credit" value={formatAmount(-credit)} tone="discount" />}
      <TotalDue label={refund ? "Refund" : "Total"} value={Math.abs(total)} />
      {!refund && <SegmentedControl label="Payment method" options={PAYMENT_METHODS} value={method} onChange={onMethodChange} block />}
      <Button variant="primary" size="xl" block shortcut={shortcuts.primaryAction} disabled={count === 0} onClick={onCharge} className="mt-2" data-autofocus>
        {refund ? `Refund ${formatMoney(-total)}` : `Charge ${formatMoney(total)}`}
      </Button>
    </div>
  );
}
