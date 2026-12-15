import Meter from "../../components/Meter";
import { formatAmount } from "../../../lib/format";

export default function ShareCell({ value, max }) {
  return (
    <span className="inline-flex items-center justify-end gap-2.5">
      {formatAmount(value)}
      <Meter value={max ? value / max : 0} tone="chart" />
    </span>
  );
}
