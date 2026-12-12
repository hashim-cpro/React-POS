import { forwardRef, useRef, useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import { appConfig } from "../../app/config";
import Button from "../../components/Button";
import Form from "../../components/Form";
import TextField from "../../components/TextField";
import ProductPicker from "../inventory/ProductPicker";

const EMPTY_LINE = { product: null, quantity: "1", cost: "" };

const BillLineEntry = forwardRef(function BillLineEntry({ onAdd }, productRef) {
  const [line, setLine] = useState(EMPTY_LINE);
  const quantityRef = useRef(null);

  const pickProduct = (product) => {
    setLine({ ...line, product, cost: product ? String(product.purchaseRate ?? "") : "" });
    if (product) quantityRef.current?.focus();
  };

  const submit = () => {
    const quantity = parseInt(line.quantity, 10);
    const costPerUnit = parseFloat(line.cost);
    if (!line.product || !(quantity > 0) || !(costPerUnit > 0)) return;
    onAdd({ product: line.product, quantity, costPerUnit });
    setLine(EMPTY_LINE);
    productRef.current?.focus();
  };

  return (
    <Form onSubmit={submit} className="grid grid-cols-2 items-end gap-3 md:grid-cols-[minmax(0,1fr)_96px_120px_auto]">
      <ProductPicker ref={productRef} label="Product" product={line.product} onPick={pickProduct} className="col-span-2 md:col-span-1" />
      <TextField
        ref={quantityRef}
        label="Qty"
        type="number"
        min="1"
        numeric
        value={line.quantity}
        onFocus={(event) => event.target.select()}
        onChange={(event) => setLine({ ...line, quantity: event.target.value })}
      />
      <TextField
        label="Cost each"
        type="number"
        min="0"
        step="0.01"
        numeric
        prefix={appConfig.currencySymbol}
        value={line.cost}
        onFocus={(event) => event.target.select()}
        onChange={(event) => setLine({ ...line, cost: event.target.value })}
      />
      <Button type="submit" icon={PlusIcon} shortcut="Enter" className="col-span-2 md:col-span-1" disabled={!line.product}>
        Add line
      </Button>
    </Form>
  );
});

export default BillLineEntry;
