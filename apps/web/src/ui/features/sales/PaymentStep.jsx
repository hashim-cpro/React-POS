import { useEffect, useRef, useState } from "react";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import Form from "../../components/Form";
import KeyCombo from "../../components/KeyCombo";
import SegmentedControl from "../../components/SegmentedControl";
import useShortcut from "../../hooks/useShortcut";
import { formatAmount, formatMoney } from "../../../lib/format";
import { sumBy } from "../../../lib/math";
import { toCents } from "./lineMath";
import { PAYMENT_METHODS, paymentMethodLabel } from "./paymentMethods";
import quickTenders from "./quickTenders";
import ReceivedField from "./ReceivedField";
import TotalDue from "./TotalDue";
import TotalsRow from "./TotalsRow";

const METHOD_KEYS = Object.fromEntries(PAYMENT_METHODS.map((option) => [option.shortcut, option.value]));
const toField = (value) => value.toFixed(2);

export default function PaymentStep({ total, method, onMethodChange, onBack, onComplete, customer, keysEnabled }) {
  const [payments, setPayments] = useState([]);
  const due = toCents(total - sumBy(payments, (payment) => payment.amount));
  const [received, setReceived] = useState(toField(due));
  const [touched, setTouched] = useState(false);
  const onAccount = method === "credit";
  const receivedRef = useRef(null);
  const completeRef = useRef(null);
  const receivedAmount = onAccount ? due : toCents(parseFloat(received) || 0);
  const partial = receivedAmount > 0 && receivedAmount < due;

  useEffect(() => (onAccount ? completeRef : receivedRef).current?.focus(), [onAccount, method, payments.length]);
  useShortcut(shortcuts.close, onBack, { enabled: keysEnabled });
  useShortcut(Object.keys(METHOD_KEYS), (_, key) => onMethodChange(METHOD_KEYS[key]), { enabled: keysEnabled });

  const fill = (amount) => {
    setReceived(toField(amount));
    setTouched(false);
    receivedRef.current?.focus();
  };

  const submit = () => {
    if (receivedAmount <= 0) return;
    if (partial) {
      setPayments([...payments, { method, amount: receivedAmount }]);
      fill(toCents(due - receivedAmount));
      return;
    }
    onComplete([...payments, { method, amount: due }], toCents(receivedAmount - due));
  };

  const pickMethodKey = (event) => {
    if (touched || !METHOD_KEYS[event.key]) return;
    event.preventDefault();
    onMethodChange(METHOD_KEYS[event.key]);
  };

  return (
    <Form onSubmit={submit} className="flex flex-col gap-1.5 border-t bg-surface-sunken p-4">
      <div className="flex items-center gap-2">
        <span className="font-sans text-title-3 text-text">{paymentMethodLabel(method)} payment</span>
        <span className="ml-auto flex items-center gap-1.5 font-sans text-caption text-text-muted touch:hidden">
          <KeyCombo combo={shortcuts.close} />
          back to cart
        </span>
      </div>
      {payments.map((payment, index) => (
        <TotalsRow key={index} label={`Paid by ${paymentMethodLabel(payment.method).toLowerCase()}`} value={formatAmount(payment.amount)} />
      ))}
      <TotalDue label={payments.length ? "Still due" : "Due"} value={due} />
      {payments.length > 0 && <SegmentedControl label="Payment method" options={PAYMENT_METHODS} value={method} onChange={onMethodChange} block />}
      {onAccount ? (
        <TotalsRow
          label={`On ${customer?.name ?? "account"}'s account`}
          value={formatMoney((customer?.balance ?? 0) + due)}
          tone="strong"
          className="text-[calc(16px*var(--fs-cart))]"
        />
      ) : (
        <>
          <ReceivedField
            ref={receivedRef}
            label="Received"
            value={received}
            onKeyDown={pickMethodKey}
            onChange={(event) => {
              setTouched(true);
              setReceived(event.target.value.replace(/[^\d.]/g, ""));
            }}
          />
          <div className="flex flex-wrap gap-1.5">
            {quickTenders(due).map((amount) => (
              <Button key={amount} size="sm" onClick={() => fill(amount)}>
                {amount === due ? "Exact" : formatMoney(amount)}
              </Button>
            ))}
          </div>
          <TotalsRow label="Change" value={formatMoney(Math.max(0, receivedAmount - due))} tone="strong" className="mt-1.5 text-[calc(16px*var(--fs-cart))]" />
        </>
      )}
      <Button ref={completeRef} type="submit" variant="primary" size="xl" block shortcut={shortcuts.submit} className="mt-2">
        {partial ? `Take ${formatMoney(receivedAmount)}` : "Complete & print"}
      </Button>
    </Form>
  );
}
