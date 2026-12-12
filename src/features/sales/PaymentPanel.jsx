import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/Button";
import DetailRow from "../../components/DetailRow";
import Form from "../../components/Form";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Text from "../../components/Text";
import { formatCurrency } from "../../lib/format";
import { sumBy } from "../../lib/math";
import { checkout, selectCartTotal } from "./cartSlice";
import { PAYMENT_METHODS, paymentMethodLabel } from "./paymentMethods";

export default function PaymentPanel({ onComplete }) {
  const dispatch = useDispatch();
  const total = useSelector(selectCartTotal);
  const [payments, setPayments] = useState([]);
  const [method, setMethod] = useState(PAYMENT_METHODS[0].value);
  const [amount, setAmount] = useState("");

  const remaining = Math.max(0, total - sumBy(payments, (payment) => payment.amount));
  const change = Math.max(0, sumBy(payments, (payment) => payment.amount) - total);
  const isSettled = remaining < 0.005;

  const addPayment = () => {
    const value = Number(amount);
    if (value <= 0) return;
    setPayments([...payments, { method, amount: value }]);
    setAmount("");
  };

  return (
    <div className="space-y-4">
      <Text variant="title">Payment Details</Text>
      {payments.map((payment, index) => (
        <DetailRow
          key={index}
          label={paymentMethodLabel(payment.method)}
          value={formatCurrency(payment.amount)}
          className="rounded-card bg-surface-muted p-2"
        />
      ))}
      {!isSettled && (
        <Form onSubmit={addPayment} className="flex gap-2">
          <Select options={PAYMENT_METHODS} value={method} onChange={(event) => setMethod(event.target.value)} />
          <Input
            type="number"
            min="0"
            step="0.01"
            placeholder={remaining.toFixed(2)}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <Button type="submit" variant="secondary">
            Add
          </Button>
        </Form>
      )}
      <DetailRow label="Remaining" value={formatCurrency(remaining)} emphasis />
      {change > 0 && <DetailRow label="Change" value={formatCurrency(change)} emphasis />}
      <Button block disabled={!isSettled} onClick={() => onComplete(dispatch(checkout(payments)))}>
        Complete Payment
      </Button>
    </div>
  );
}
