import { useEffect, useRef, useState } from "react";
import { shortcuts } from "../../app/shortcuts";
import { appConfig } from "../../app/config";
import Button from "../../components/Button";
import Form from "../../components/Form";
import Money from "../../components/Money";
import SegmentedControl from "../../components/SegmentedControl";
import TextField from "../../components/TextField";
import useShortcut from "../../hooks/useShortcut";
import { formatAmount, formatMoney } from "../../lib/format";
import { sumBy } from "../../lib/math";
import { PAYMENT_METHODS, paymentMethodLabel } from "./paymentMethods";
import quickTenders from "./quickTenders";
import TotalsRow from "./TotalsRow";

const METHOD_KEYS = PAYMENT_METHODS.map((method) => method.shortcut);
const cents = (value) => Math.round(value * 100) / 100;
const toField = (value) => value.toFixed(2);

export default function PaymentStep({ total, method, onMethodChange, onBack, onComplete }) {
  const [payments, setPayments] = useState([]);
  const due = cents(total - sumBy(payments, (payment) => payment.amount));
  const [received, setReceived] = useState(toField(due));
  const receivedAmount = cents(parseFloat(received) || 0);
  const partial = receivedAmount > 0 && receivedAmount < due;
  const completeRef = useRef(null);

  useEffect(() => completeRef.current?.focus(), []);
  useShortcut(METHOD_KEYS, (_, key) => onMethodChange(PAYMENT_METHODS.find((option) => option.shortcut === key).value));
  useShortcut(shortcuts.close, onBack);

  const submit = () => {
    if (receivedAmount <= 0) return;
    if (partial) {
      setPayments([...payments, { method, amount: receivedAmount }]);
      setReceived(toField(cents(due - receivedAmount)));
      return;
    }
    onComplete([...payments, { method, amount: due }], cents(receivedAmount - due));
  };

  return (
    <Form onSubmit={submit} className="flex flex-col gap-3 border-t bg-surface-sunken p-4">
      {payments.map((payment, index) => (
        <TotalsRow key={index} label={`Paid by ${paymentMethodLabel(payment.method).toLowerCase()}`} value={formatAmount(payment.amount)} />
      ))}
      <div className="flex items-baseline justify-between">
        <span className="font-sans text-cart-label text-text">{payments.length ? "Still due" : "Due"}</span>
        <Money value={due} className="text-cart-xl text-text" />
      </div>
      <SegmentedControl label="Payment method" options={PAYMENT_METHODS} value={method} onChange={onMethodChange} block />
      <TextField
        label="Received"
        type="number"
        step="0.01"
        min="0"
        numeric
        prefix={appConfig.currencySymbol}
        value={received}
        onFocus={(event) => event.target.select()}
        onChange={(event) => setReceived(event.target.value)}
      />
      <div className="flex flex-wrap gap-2">
        {quickTenders(due).map((amount) => (
          <Button key={amount} size="sm" onClick={() => setReceived(toField(amount))}>
            {amount === due ? "Exact" : formatMoney(amount)}
          </Button>
        ))}
      </div>
      <TotalsRow label="Change" value={formatAmount(Math.max(0, receivedAmount - due))} />
      <div className="flex gap-2">
        <Button variant="ghost" size="xl" shortcut={shortcuts.close} onClick={onBack}>
          Back
        </Button>
        <Button ref={completeRef} type="submit" variant="primary" size="xl" shortcut={shortcuts.submit} className="min-w-0 flex-1">
          {partial ? `Take ${formatMoney(receivedAmount)}` : "Complete sale"}
        </Button>
      </div>
    </Form>
  );
}
