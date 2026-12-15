import { useState } from "react";
import { useDispatch } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import Dialog from "../../components/Dialog";
import Field from "../../components/Field";
import SegmentedControl from "../../components/SegmentedControl";
import Select from "../../components/Select";
import TextField from "../../components/TextField";
import useToast from "../../hooks/useToast";
import { stockMoved, stockMoveUndone } from "../../data/inventory/commands";
import { toPaisa } from "../../data/money";
import { ADJUST_MODES, STOCK_REASONS, stockDelta } from "./stockReasons";

export default function AdjustStockDialog({ products, onClose }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const [mode, setMode] = useState("add");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState(STOCK_REASONS[0]);
  const single = products.length === 1 ? products[0] : null;

  const submit = () => {
    const amount = Math.floor(Number(quantity));
    if (!(amount >= 0)) return;
    const moves = products
      .map((product) => ({ product, delta: stockDelta(mode, amount, product.quantity) }))
      .filter(({ delta }) => delta !== 0)
      .map(({ product, delta }) => dispatch(stockMoved({ productId: product.id, delta, reason, unitCost: toPaisa(product.purchaseRate) })));
    onClose();
    if (!moves.length) return;
    showToast({
      message: single ? `${single.name}: ${single.quantity + moves[0].delta} in stock · ${reason}` : `Adjusted stock of ${moves.length} products · ${reason}`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => moves.forEach((move) => dispatch(stockMoveUndone(move.id))) }],
    });
  };

  return (
    <Dialog
      title="Adjust stock"
      description={single ? `${single.name} · ${single.quantity} in stock` : `${products.length} products`}
      onClose={onClose}
      onSubmit={submit}
      submitLabel="Save"
    >
      <SegmentedControl label="Adjustment" block options={ADJUST_MODES} value={mode} onChange={setMode} />
      <TextField label={mode === "set" ? "Count on the shelf" : "Quantity"} type="number" min="0" step="1" numeric required value={quantity} onChange={(event) => setQuantity(event.target.value)} />
      <Field label="Reason">
        <Select options={STOCK_REASONS} value={reason} aria-label="Reason" onChange={(event) => setReason(event.target.value)} />
      </Field>
      <p className="font-sans text-caption text-text-muted">Every change is logged in Stock moves with its reason.</p>
    </Dialog>
  );
}
