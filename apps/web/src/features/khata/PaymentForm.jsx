import { useState } from "react";
import { useDispatch } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import SegmentedControl from "../../components/SegmentedControl";
import TextField from "../../components/TextField";
import { partyPaid, partyPaymentUndone } from "../../data/khata/commands";
import useToast from "../../hooks/useToast";
import { formatMoney } from "../../lib/format";

const METHODS = [
  { value: "cash", label: "Cash" },
  { value: "bank", label: "Bank" },
  { value: "mobile", label: "JazzCash" },
];

export default function PaymentForm({ party, balance }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [reference, setReference] = useState("");
  const owedToUs = balance > 0;
  const value = Number(amount) || 0;

  const submit = async (event) => {
    event.preventDefault();
    if (value <= 0) return;
    setAmount("");
    setReference("");
    const paymentId = await dispatch(partyPaid({ partyId: party.id, owedToUs, amount: value, method, reference: reference.trim() }));
    showToast({
      message: `${owedToUs ? "Received from" : "Paid to"} ${party.name} · ${formatMoney(value)}`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => dispatch(partyPaymentUndone(paymentId)) }],
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <TextField label={owedToUs ? "Received" : "Paid"} inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder={formatMoney(Math.abs(balance))} />
        <TextField label="Reference" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Cheque or slip no." />
      </div>
      <div className="flex items-center gap-2">
        <SegmentedControl label="Paid with" size="sm" options={METHODS} value={method} onChange={setMethod} />
        <Button type="submit" variant="primary" size="sm" className="ml-auto" disabled={value <= 0}>
          Record payment
        </Button>
      </div>
    </form>
  );
}
