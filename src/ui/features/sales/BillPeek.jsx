import { ArrowUturnLeftIcon, PrinterIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import { countLabel, formatDateTime } from "../../../lib/format";
import { comboText } from "../../../lib/keys";
import BillFacts from "./BillFacts";
import { STATUS_TONES, billStatus, isReturn } from "./billFigures";
import { itemCount } from "./billItems";
import MiniLine from "./MiniLine";
import { billNumber } from "./salesSlice";

export default function BillPeek({ sale, onClose, onRecordPayment, onReturn, onReprint }) {
  const status = billStatus(sale);
  return (
    <aside aria-label={`Bill ${billNumber(sale)}`} className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border bg-surface shadow-card">
      <header className="flex items-center gap-2 border-b py-3 pl-4 pr-3">
        <h3 className="m-0 flex-1 font-sans text-title-3 text-text">
          {isReturn(sale) ? "Return" : "Sale"} {billNumber(sale)}
        </h3>
        {sale.billType === "wholesale" && (
          <Badge tone="wholesale" dot={false}>
            Wholesale
          </Badge>
        )}
        <Button variant="ghost" size="sm" icon={XMarkIcon} aria-label="Close" onClick={onClose} />
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-sans text-label font-semibold text-text">{sale.partyName ?? "Walk-in"}</p>
            <p className="font-sans text-caption text-text-muted">
              {formatDateTime(sale.date)} · {countLabel(itemCount(sale.items), "item")}
              {sale.returnOfNumber && ` · for #${sale.returnOfNumber}`}
            </p>
          </div>
          {STATUS_TONES[status] && <Badge tone={STATUS_TONES[status]}>{status}</Badge>}
        </div>
        <div>
          {sale.items.map((item) => (
            <MiniLine key={item.id} item={item} />
          ))}
        </div>
        <BillFacts sale={sale} />
      </div>
      <footer className="flex flex-wrap gap-2 border-t bg-surface-sunken px-4 py-3">
        {sale.due > 0 && (
          <Button variant="primary" size="sm" onClick={onRecordPayment}>
            Record payment
          </Button>
        )}
        {!isReturn(sale) && (
          <Button size="sm" icon={ArrowUturnLeftIcon} onClick={onReturn}>
            Return
          </Button>
        )}
        <Button size="sm" icon={PrinterIcon} aria-label={`Reprint, ${comboText(shortcuts.printReceipt)}`} title={`Reprint (${comboText(shortcuts.printReceipt)})`} onClick={onReprint} className="ml-auto" />
      </footer>
    </aside>
  );
}
