import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import SegmentedControl from "../../components/SegmentedControl";
import { countLabel, formatAmount, formatMoney } from "../../../lib/format";
import TotalDue from "./TotalDue";
import TotalsRow from "./TotalsRow";

export default function RefundPanel({ count, total, methods, method, onMethodChange, onRefund, onSwap }) {
  return (
    <section aria-label="Refund" className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border bg-surface shadow-card">
      <header className="flex items-center gap-2 border-b px-4 py-3.5">
        <h3 className="font-sans text-title-3 text-text">Refund</h3>
      </header>
      <div className="flex-1" />
      <div className="flex flex-col gap-1.5 border-t bg-surface-sunken p-4">
        <TotalsRow label={countLabel(count, "item")} value={formatAmount(total)} />
        <TotalDue label="Refund" value={total} />
        <SegmentedControl label="Refund method" options={methods} value={method} onChange={onMethodChange} block />
        <Button variant="primary" size="xl" block shortcut={shortcuts.primaryAction} disabled={!count} onClick={onRefund} className="mt-2">
          Refund {formatMoney(total)}
        </Button>
        <Button variant="ghost" block icon={ArrowPathIcon} shortcut={shortcuts.swapReturn} disabled={!count} onClick={onSwap}>
          Swap for other items
        </Button>
      </div>
    </section>
  );
}
