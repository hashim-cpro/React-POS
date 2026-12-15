import Barcode from "../../components/Barcode";
import { formatMoney } from "../../../lib/format";

export default function ShelfLabel({ product }) {
  const code = product.barcode || product.sku;
  return (
    <div className="flex break-inside-avoid flex-col items-center gap-1 rounded-sm border border-ink bg-paper p-2 text-center text-ink">
      <span className="line-clamp-2 font-text text-product-sm">{product.name}</span>
      <span className="font-sans text-title-3 tabular-nums">{formatMoney(product.retailPrice)}</span>
      {code && <Barcode value={code} width={1.2} height={32} fontSize={10} />}
    </div>
  );
}
