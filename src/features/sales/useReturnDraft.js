import { useState } from "react";
import { toCents } from "./lineMath";
import { returnedQuantities } from "./salesSlice";

const fromBill = (sale, sales) => {
  const returned = returnedQuantities(sales, sale.id);
  return sale.items.map((item) => ({
    id: item.id,
    name: item.name,
    unitPrice: toCents(item.lineTotal / item.quantity),
    max: item.quantity - (returned[item.id] ?? 0),
    quantity: 0,
    pulse: 0,
  }));
};

const fromProduct = (product) => ({ id: product.id, name: product.name, unitPrice: product.retailPrice, max: Infinity, quantity: 1, pulse: 0 });

const clamp = (line, quantity) => Math.max(0, Math.min(line.max, quantity));

export default function useReturnDraft() {
  const [bill, setBill] = useState(null);
  const [lines, setLines] = useState([]);
  const chosen = lines.filter((line) => line.quantity > 0);

  const loadBill = (sale, sales) => {
    setBill(sale);
    setLines(fromBill(sale, sales));
  };

  const addProduct = (product) => {
    const known = lines.some((line) => line.id === product.id);
    if (bill && !known) return false;
    setLines((current) =>
      known
        ? current.map((line) => (line.id === product.id ? { ...line, quantity: clamp(line, line.quantity + 1), pulse: line.pulse + 1 } : line))
        : [...current, fromProduct(product)]
    );
    return true;
  };

  const setQuantity = (target, quantity) =>
    setLines((current) =>
      current.map((line) => (line.id === target.id ? { ...line, quantity: clamp(line, quantity) } : line)).filter((line) => bill || line.quantity > 0)
    );

  const returnAll = () => setLines((current) => current.map((line) => ({ ...line, quantity: Number.isFinite(line.max) ? line.max : line.quantity })));

  const reset = () => {
    setBill(null);
    setLines([]);
  };

  return {
    bill,
    lines,
    chosen: chosen.map((line) => ({ ...line, lineTotal: toCents(line.unitPrice * line.quantity) })),
    count: chosen.reduce((sum, line) => sum + line.quantity, 0),
    total: toCents(chosen.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)),
    loadBill,
    addProduct,
    setQuantity,
    returnAll,
    reset,
  };
}
