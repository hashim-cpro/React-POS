import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import Card from "../../components/Card";
import Money from "../../components/Money";
import SuggestField from "../../components/SuggestField";
import TextField from "../../components/TextField";
import useAutoFocus from "../../hooks/useAutoFocus";
import useShortcut from "../../hooks/useShortcut";
import useToast from "../../hooks/useToast";
import createId from "../../lib/id";
import { formatMoney, toDateInput } from "../../lib/format";
import { sumBy } from "../../lib/math";
import BillLineEntry from "./BillLineEntry";
import BillLines from "./BillLines";
import { saveBill, selectSuppliers } from "./purchasesSlice";

export default function PurchaseBill() {
  const dispatch = useDispatch();
  const showToast = useToast();
  const suppliers = useSelector(selectSuppliers);
  const [supplier, setSupplier] = useState(suppliers[0] ?? "");
  const [date, setDate] = useState(toDateInput());
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState([]);
  const supplierRef = useRef(null);
  const productRef = useRef(null);
  const total = sumBy(lines, (line) => line.quantity * line.costPerUnit);
  useAutoFocus(supplierRef);

  const save = () => {
    if (!lines.length) return;
    if (!supplier.trim()) {
      showToast({ tone: "error", message: "Add the supplier's name before saving the purchase." });
      supplierRef.current?.focus();
      return;
    }
    dispatch(saveBill({ supplier: supplier.trim(), date: new Date(date).toISOString(), notes, lines }));
    showToast({ message: `Saved purchase from ${supplier} · ${lines.length} ${lines.length === 1 ? "line" : "lines"} · ${formatMoney(total)}` });
    setLines([]);
    setNotes("");
    productRef.current?.focus();
  };

  useShortcut(shortcuts.primaryAction, save);

  return (
    <Card className="flex flex-col gap-4">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px]">
        <SuggestField
          ref={supplierRef}
          label="Supplier"
          suggestions={suppliers}
          placeholder="Who are you buying from?"
          value={supplier}
          onChange={(event) => setSupplier(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            productRef.current?.focus();
          }}
        />
        <TextField label="Date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </div>
      <BillLineEntry ref={productRef} onAdd={(line) => setLines([...lines, { ...line, id: createId("line") }])} />
      <BillLines lines={lines} onRemove={(id) => setLines(lines.filter((line) => line.id !== id))} />
      <TextField label="Notes" placeholder="Invoice number, delivery notes…" value={notes} onChange={(event) => setNotes(event.target.value)} />
      <div className="flex flex-wrap items-center justify-end gap-4 border-t pt-4">
        <div className="flex items-baseline gap-3">
          <span className="font-sans text-cart-label text-text-secondary">Total</span>
          <Money value={total} className="text-figure-lg text-text" />
        </div>
        <Button variant="primary" size="lg" shortcut={shortcuts.primaryAction} disabled={!lines.length} onClick={save} className="max-md:w-full">
          Save purchase
        </Button>
      </div>
    </Card>
  );
}
