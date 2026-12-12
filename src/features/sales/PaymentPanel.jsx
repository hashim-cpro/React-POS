import { useState } from "react";
import { useSelector } from "react-redux";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Select from "../../components/Select";
import { formatMoney } from "../../lib/format";
import { sumBy } from "../../lib/math";
import { selectCartTotal } from "./cartSlice";
import { PAYMENT_METHODS, paymentMethodLabel } from "./paymentMethods";

export default function PaymentPanel({ onComplete }) {
  const total = useSelector(selectCartTotal);
  const [payments, setPayments] = useState([]);
  const [method, setMethod] = useState(PAYMENT_METHODS[0].value);
  const [amount, setAmount] = useState("");

  const paid = sumBy(payments, (payment) => payment.amount);
  const remaining = total - paid;

  const addPayment = () => {
    const value = parseFloat(amount);
    if (!amount || value <= 0) return;
    setPayments([...payments, { method, amount: value }]);
    setAmount("");
  };

  const complete = () => {
    if (Math.abs(paid - total) > 0.01) {
      alert("Please complete the full payment amount");
      return;
    }
    onComplete(payments);
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold">Payment Details</h3>

      <div className="space-y-2">
        {payments.map((payment, index) => (
          <div key={index} className="flex justify-between items-center bg-bg-tertiary p-2 rounded">
            <span>{paymentMethodLabel(payment.method)}</span>
            <span>{formatMoney(payment.amount)}</span>
          </div>
        ))}
      </div>

      {remaining > 0 && (
        <div className="flex gap-2">
          <Select options={PAYMENT_METHODS} className="flex-1" value={method} onChange={(event) => setMethod(event.target.value)} />
          <Input
            type="number"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Amount"
            className="flex-1"
            step="0.01"
            min="0"
            max={remaining}
          />
          <Button variant="secondary" onClick={addPayment}>
            Add
          </Button>
        </div>
      )}

      <div className="flex justify-between font-semibold">
        <span>Remaining:</span>
        <span>{formatMoney(remaining)}</span>
      </div>

      <Button className="w-full" onClick={complete} disabled={remaining > 0}>
        Complete Payment
      </Button>
    </div>
  );
}
