import { useId } from "react";
import { headCell, numericHead } from "./gridStyles";
import LineEntryRow from "./LineEntryRow";
import ProductSuggestions from "./ProductSuggestions";
import PurchaseLineRow from "./PurchaseLineRow";

const COLUMNS = [
  { key: "product", label: "Product", className: headCell },
  { key: "quantity", label: "Qty", className: `${numericHead} w-[calc(72px*var(--fs-table))]` },
  { key: "cost", label: "Cost", className: `${numericHead} w-[calc(88px*var(--fs-table))]` },
  { key: "lastCost", label: "Last cost", className: `${numericHead} w-[calc(96px*var(--fs-table))]` },
  { key: "sellPrice", label: "Sell price", className: `${numericHead} w-[calc(88px*var(--fs-table))]` },
  { key: "total", label: "Line total", className: `${numericHead} w-[calc(96px*var(--fs-table))]` },
  { key: "remove", label: "", className: `${headCell} w-10` },
];

export default function PurchaseGrid({ lines, lineEntry, onChangeLine, onRemoveLine }) {
  const listId = useId();
  const focusProduct = () => lineEntry.productRef.current?.focus();
  return (
    <>
      <div className="overflow-x-auto rounded-lg border bg-surface shadow-card contrast:border-border">
        <table className="w-full min-w-[calc(680px*var(--fs-table))] table-fixed border-collapse">
          <thead>
            <tr>
              {COLUMNS.map((column) => (
                <th key={column.key} scope="col" className={column.className}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <PurchaseLineRow key={line.id} line={line} onChange={(patch) => onChangeLine(line.id, patch)} onRemove={onRemoveLine} onDone={focusProduct} />
            ))}
            <LineEntryRow lineEntry={lineEntry} listId={listId} />
          </tbody>
        </table>
      </div>
      {lineEntry.showList && <ProductSuggestions id={listId} lineEntry={lineEntry} />}
    </>
  );
}
