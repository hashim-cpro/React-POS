import { XMarkIcon } from "@heroicons/react/24/outline";
import Button from "../../components/Button";
import { formatDateTime, formatMoney } from "../../../lib/format";
import { paymentSummary } from "./paymentMethods";
import { billNumber } from "./salesSlice";

export default function BillSummary({ sale, onReturnAll, onClear }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border bg-surface px-4 py-3 shadow-card">
      <div className="min-w-0 flex-1">
        <p className="font-sans text-title-3 text-text">Sale {billNumber(sale)}</p>
        <p className="font-sans text-caption text-text-muted">
          {formatDateTime(sale.date)} · {sale.partyName ?? "Walk-in"} · {paymentSummary(sale.payments)} · {formatMoney(sale.total)}
        </p>
      </div>
      <Button size="sm" onClick={onReturnAll}>
        Return all
      </Button>
      <Button variant="ghost" size="sm" icon={XMarkIcon} aria-label="Clear the bill" onClick={onClear} />
    </div>
  );
}
