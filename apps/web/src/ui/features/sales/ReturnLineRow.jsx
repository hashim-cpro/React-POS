import QuantityStepper from "../../components/QuantityStepper";
import { formatAmount } from "../../../lib/format";
import ProductName from "../inventory/ProductName";
import GridCell from "./GridCell";

export default function ReturnLineRow({ line, onQuantity }) {
  return (
    <tr className="hover:[&>td]:bg-accent-ghost">
      <GridCell pulse={line.pulse || undefined} className="min-w-[200px] py-1.5">
        <ProductName name={line.name} className="text-product-sm" />
      </GridCell>
      <GridCell pulse={line.pulse || undefined} className="text-right tabular-nums">
        {Number.isFinite(line.max) ? line.max : "—"}
      </GridCell>
      <GridCell pulse={line.pulse || undefined} className="text-right">
        <QuantityStepper value={line.quantity} label={line.name} onChange={(quantity) => onQuantity(line, quantity)} />
      </GridCell>
      <GridCell pulse={line.pulse || undefined} className="text-right font-sans font-medium tabular-nums text-text">{formatAmount(line.unitPrice)}</GridCell>
      <GridCell pulse={line.pulse || undefined} className="text-right font-sans font-medium tabular-nums text-text">{formatAmount(line.unitPrice * line.quantity)}</GridCell>
    </tr>
  );
}
