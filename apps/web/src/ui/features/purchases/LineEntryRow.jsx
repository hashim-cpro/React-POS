import Input from "../../components/Input";
import { formatAmount } from "../../../lib/format";
import evaluateArithmetic from "../../../lib/arithmetic";
import { inputCell, numericCell } from "./gridStyles";
import LastCostCell from "./LastCostCell";
import NumberCell from "./NumberCell";

export default function LineEntryRow({ lineEntry, listId }) {
  const { entry, productRef, quantityRef, costRef, change, typeProduct, setOpen, showList, cursor, problem, commit, handleProductKey } = lineEntry;
  const { product } = entry;
  const quantity = evaluateArithmetic(entry.quantity);
  const cost = evaluateArithmetic(entry.cost);

  return (
    <tr className="bg-surface">
      <td className={inputCell}>
        <Input
          ref={productRef}
          size="cell"
          role="combobox"
          aria-label="Product"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList ? `${listId}-${cursor}` : undefined}
          autoComplete="off"
          placeholder="Search or scan a product"
          value={entry.query}
          onChange={(event) => typeProduct(event.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleProductKey}
          inputClassName={product ? "font-bold" : undefined}
        />
      </td>
      <td className={inputCell}>
        <NumberCell ref={quantityRef} label="Quantity" placeholder="Qty" value={entry.quantity} invalid={problem === "quantity"} onChange={(value) => change({ quantity: value })} onEnter={commit} />
      </td>
      <td className={inputCell}>
        <NumberCell ref={costRef} label="Cost" placeholder="Cost" value={entry.cost} invalid={problem === "cost"} onChange={(value) => change({ cost: value })} onEnter={commit} />
      </td>
      <td className={numericCell}>{product && <LastCostCell line={{ ...product, cost: cost ?? product.lastCost }} />}</td>
      <td className={product?.isNew ? inputCell : numericCell}>
        {product?.isNew ? (
          <NumberCell label="Sell price" placeholder="Sell" value={entry.sellPrice} onChange={(value) => change({ sellPrice: value })} onEnter={commit} />
        ) : (
          product && <span className="text-text-muted">{formatAmount(Number(entry.sellPrice))}</span>
        )}
      </td>
      <td className={numericCell}>{quantity > 0 && cost !== null && formatAmount(quantity * cost)}</td>
      <td className="border-t" />
    </tr>
  );
}
