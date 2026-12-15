import Badge from "../../components/Badge";
import { STATUS_TONES } from "./billFigures";
import { itemPreview } from "./billItems";

export const historyCells = {
  customer: (sale, value) => (
    <span className="inline-flex items-center gap-1.5 text-text">
      {value}
      {sale.billType === "wholesale" && (
        <Badge tone="wholesale" dot={false} className="h-[18px] px-[5px]">
          W
        </Badge>
      )}
    </span>
  ),
  items: (sale, value) => (
    <span className="block max-w-[260px] truncate">
      <b className="font-semibold text-text">{value}</b> <span className="text-text-muted">· {itemPreview(sale.items)}</span>
    </span>
  ),
  payment: (_, value) => (STATUS_TONES[value] ? <Badge tone={STATUS_TONES[value]}>{value}</Badge> : value),
};
