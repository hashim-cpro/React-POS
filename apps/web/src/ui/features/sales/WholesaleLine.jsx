import { useDispatch } from "react-redux";
import Select from "../../components/Select";
import cx from "../../../lib/cx";
import { formatAmount } from "../../../lib/format";
import ProductName from "../inventory/ProductName";
import { lineSelected } from "./cartSlice";
import GridCell from "./GridCell";
import GridInput from "./GridInput";
import { PACK_SIZES } from "./priceLists";
import useCartActions from "./useCartActions";

const CURSOR =
  "[&>td]:shadow-[inset_0_2px_0_var(--focus),inset_0_-2px_0_var(--focus)] [&>td:first-child]:shadow-[inset_2px_2px_0_var(--focus),inset_0_-2px_0_var(--focus)] [&>td:last-child]:shadow-[inset_-2px_2px_0_var(--focus),inset_0_-2px_0_var(--focus)]";

export default function WholesaleLine({ line, selected, onEnter }) {
  const dispatch = useDispatch();
  const { setQuantity, setPackSize, setPrice } = useCartActions();
  const select = () => dispatch(lineSelected(line.id));
  const number = (raw) => parseFloat(String(raw).replace(/[^\d.]/g, ""));

  return (
    <tr onClick={select} className={cx("animate-rise hover:[&>td]:bg-accent-ghost", selected && CURSOR)}>
      <GridCell pulse={line.flash} className="min-w-[200px] py-1.5">
        <ProductName name={line.name} className="text-product-sm" />
      </GridCell>
      <GridCell pulse={line.flash} className="w-24">
        <GridInput label={`Quantity of ${line.name}`} value={line.quantity} onFocus={select} onEnter={onEnter} onCommit={(raw) => setQuantity(line, Math.round(number(raw)) || 0)} />
      </GridCell>
      <GridCell pulse={line.flash} className="w-28">
        <Select
          size="sm"
          aria-label={`Unit of ${line.name}`}
          options={PACK_SIZES}
          value={line.packSize}
          onFocus={select}
          onChange={(event) => setPackSize(line, Number(event.target.value))}
        />
      </GridCell>
      <GridCell pulse={line.flash} className="w-28 bg-wholesale-soft">
        <GridInput
          label={`Price of ${line.name}`}
          value={line.piecePrice.toFixed(2)}
          onFocus={select}
          onEnter={onEnter}
          onCommit={(raw) => setPrice(line, Number.isNaN(number(raw)) ? null : number(raw))}
        />
      </GridCell>
      <GridCell pulse={line.flash} className="w-24 whitespace-nowrap text-right text-text-muted tabular-nums">
        {line.retailPrice !== line.piecePrice && <s>{formatAmount(line.retailPrice)}</s>}
      </GridCell>
      <GridCell pulse={line.flash} className="w-28 whitespace-nowrap text-right font-sans font-medium tabular-nums text-text">{formatAmount(line.lineTotal)}</GridCell>
    </tr>
  );
}
