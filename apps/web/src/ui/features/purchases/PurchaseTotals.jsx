import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import Money from "../../components/Money";
import SegmentedControl from "../../components/SegmentedControl";
import TextField from "../../components/TextField";
import { appConfig } from "../../../lib/appConfig";
import { countLabel, formatAmount, formatMoney } from "../../../lib/format";
import NumberCell from "./NumberCell";
import { toNumber } from "../../../lib/purchaseLines";
import { billTotal, linesTotal, PAYMENT_TERMS, unitCount } from "./purchaseBill";

const ROW = "flex items-center justify-between gap-3 font-sans text-cart font-normal tabular-nums text-text-secondary";

const balanceNote = (draft, total) => {
  const owed = draft.payment === "credit" ? total : Math.max(0, total - toNumber(draft.paid));
  const who = draft.supplier.trim() || "the supplier";
  return owed > 0 ? `Adds ${formatMoney(owed)} to ${who}’s balance` : `Paid in full`;
};

export default function PurchaseTotals({ draft, onChange, onSave }) {
  const total = billTotal(draft);
  const lineCount = draft.lines.length;
  return (
    <aside aria-label="Purchase total" className="flex min-h-0 flex-col self-start @max-lg:w-full @lg:self-stretch overflow-hidden rounded-lg border bg-surface shadow-card contrast:border-border">
      <div className="flex flex-1 flex-col gap-1.5 bg-surface-sunken p-4">
        <div className={ROW}>
          <span>
            {countLabel(lineCount, "line")} · {countLabel(unitCount(draft.lines), "unit")}
          </span>
          <span>{formatAmount(linesTotal(draft.lines))}</span>
        </div>
        <label className={ROW}>
          <span>Freight</span>
          <NumberCell ghost label="Freight" placeholder="0.00" value={draft.freight} format={formatAmount} onChange={(freight) => onChange({ freight })} className="-mr-2 w-28" />
        </label>
        <div className="mb-2 mt-1 flex items-baseline justify-between">
          <span className="font-sans text-cart-label text-text">Total</span>
          <Money value={total} tone="plain" className="text-cart-xl text-text" symbolClassName="mr-1.5 text-[calc(16px*var(--fs-cart))] font-medium tracking-normal text-text-muted" />
        </div>
        <SegmentedControl label="Payment" options={PAYMENT_TERMS} value={draft.payment} onChange={(payment) => onChange({ payment })} block />
        {draft.payment === "part" && (
          <TextField label="Paid now" numeric prefix={appConfig.currencySymbol} inputMode="decimal" value={draft.paid} onChange={(event) => onChange({ paid: event.target.value })} className="mt-1.5" />
        )}
        {draft.payment !== "paid" && <p className="font-sans text-caption text-text-muted">{balanceNote(draft, total)}</p>}
        <div className="min-h-3 flex-1 @max-lg:hidden" />
        <Button variant="primary" size="xl" block shortcut={shortcuts.primaryAction} disabled={!lineCount} onClick={onSave}>
          Save purchase
        </Button>
      </div>
    </aside>
  );
}
