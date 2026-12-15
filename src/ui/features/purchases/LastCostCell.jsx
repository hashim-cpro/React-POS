import Badge from "../../components/Badge";
import { formatAmount } from "../../../lib/format";
import { costChange } from "./purchaseBill";

export default function LastCostCell({ line }) {
  if (line.isNew) return <Badge tone="info" dot={false}>New</Badge>;
  if (line.lastCost == null) return <span className="text-text-muted">–</span>;
  const delta = costChange({ ...line, cost: Number(line.cost) || 0 });
  if (!delta) return <span className="text-text-muted">{formatAmount(line.lastCost)}</span>;
  return (
    <span title={`Cost ${delta > 0 ? "rose" : "fell"} from ${formatAmount(line.lastCost)} to ${formatAmount(Number(line.cost))}`}>
      <Badge tone="warning" dot={false}>
        {delta > 0 ? "▲" : "▼"} {formatAmount(line.lastCost)}
      </Badge>
    </span>
  );
}
