import { useSelector } from "react-redux";
import { selectCart, selectCartLines, selectSelectedLineId } from "./cartSlice";
import { priceListLabel } from "./priceLists";
import TableFrame from "./TableFrame";
import TableHead from "./TableHead";
import WholesaleLine from "./WholesaleLine";

export default function WholesaleLines({ onEnter }) {
  const lines = useSelector(selectCartLines);
  const selectedId = useSelector(selectSelectedLineId);
  const { priceList } = useSelector(selectCart);
  const columns = [
    { label: "Product" },
    { label: "Qty", align: "right" },
    { label: "Unit" },
    { key: "tier", label: priceListLabel(priceList), align: "right", className: "text-wholesale" },
    { label: "Retail", align: "right" },
    { label: "Total", align: "right" },
  ];

  return (
    <TableFrame label="Bill lines">
        <TableHead columns={columns} />
        <tbody>
          {lines.map((line) => (
            <WholesaleLine key={line.id} line={line} selected={line.id === selectedId} onEnter={onEnter} />
          ))}
          {lines.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="border-t px-3 py-8 text-center font-sans text-body-sm text-text-muted">
                Scan or search above to add the first line.
              </td>
            </tr>
          )}
        </tbody>
    </TableFrame>
  );
}
