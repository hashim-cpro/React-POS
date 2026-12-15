import { XMarkIcon } from "@heroicons/react/24/outline";
import Button from "../../components/Button";
import { formatAmount } from "../../../lib/format";
import ProductName from "../inventory/ProductName";
import { keyCell, inputCell, numericCell } from "./gridStyles";
import LastCostCell from "./LastCostCell";
import NumberCell from "./NumberCell";
import { lineTotal } from "./purchaseBill";

export default function PurchaseLineRow({ line, onChange, onRemove, onDone }) {
  const cell = (field, label, format) => (
    <td className={inputCell}>
      <NumberCell ghost label={`${label} of ${line.name}`} value={line[field]} onChange={(value) => onChange({ [field]: value })} onEnter={onDone} format={format} invalid={!(Number(line[field]) >= (field === "quantity" ? 1 : 0))} />
    </td>
  );

  return (
    <tr data-line-id={line.id} className="group transition-colors duration-instant hover:bg-accent-ghost focus-within:bg-surface">
      <td className={`${keyCell} max-w-0`}>
        <ProductName name={line.name} lines={1} />
      </td>
      {cell("quantity", "Quantity")}
      {cell("cost", "Cost", formatAmount)}
      <td className={numericCell}>
        <LastCostCell line={line} />
      </td>
      {cell("sellPrice", "Sell price", formatAmount)}
      <td className={numericCell}>{formatAmount(lineTotal(line))}</td>
      <td className="w-10 border-t px-1.5 text-right">
        <Button
          variant="ghost"
          size="sm"
          icon={XMarkIcon}
          aria-label={`Remove ${line.name}`}
          title="Remove line"
          onClick={() => onRemove(line.id)}
          className="opacity-0 transition-opacity duration-instant focus-visible:opacity-100 group-hover:opacity-100 touch:opacity-100"
        />
      </td>
    </tr>
  );
}
