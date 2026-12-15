import { useState } from "react";
import { useSelector } from "react-redux";
import { addDays, format } from "date-fns";
import { BuildingStorefrontIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import TextField from "../../components/TextField";
import { appConfig } from "../../../lib/appConfig";
import { countLabel, formatAmount, formatMoney, formatPercent } from "../../../lib/format";
import { selectCart, selectCartSummary, selectCustomer } from "./cartSlice";
import useShortcut from "../../hooks/useShortcut";
import { toCents } from "./lineMath";
import TotalDue from "./TotalDue";
import TotalsRow from "./TotalsRow";

export default function WholesaleBill({ onSave, onDraft, onPickParty, onClose, keysEnabled }) {
  const summary = useSelector(selectCartSummary);
  const party = useSelector(selectCustomer);
  const { termsDays } = useSelector(selectCart);
  const [paid, setPaid] = useState("");
  const paidNow = toCents(parseFloat(paid) || 0);
  const previous = party?.balance ?? 0;
  const newBalance = toCents(previous + summary.total - Math.min(paidNow, summary.total));
  const dueOn = format(addDays(new Date(), termsDays), "d MMM");

  const save = () => {
    if (!party) return onPickParty();
    const amount = Math.min(paidNow, summary.total);
    onSave(amount > 0 ? [{ method: "cash", amount }] : [], toCents(Math.max(0, paidNow - summary.total)));
    setPaid("");
    return undefined;
  };

  useShortcut([shortcuts.primaryAction, shortcuts.charge], () => summary.lines && save(), { enabled: keysEnabled });
  useShortcut(shortcuts.saveDraft, () => summary.lines && onDraft(), { enabled: keysEnabled });

  return (
    <section aria-label="Wholesale bill" className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border bg-surface shadow-card">
      <p className="flex items-center gap-2 bg-wholesale-soft px-4 py-2 font-sans text-caption font-semibold text-wholesale">
        <BuildingStorefrontIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">WHOLESALE · {party?.name ?? "Choose a party"}</span>
        {onClose && <Button variant="ghost" size="sm" icon={XMarkIcon} aria-label="Close bill" onClick={onClose} className="-my-1" />}
      </p>
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto bg-surface-sunken p-4">
        <TotalsRow label={`${countLabel(summary.lines, "line")} · ${countLabel(summary.units, "unit")}`} value={formatAmount(summary.subtotal)} />
        {summary.discount > 0 && <TotalsRow label="Discount" value={formatAmount(-summary.discount)} tone="discount" />}
        {summary.partyDiscount > 0 && <TotalsRow label={`Party discount ${formatPercent(party.discount)}`} value={formatAmount(-summary.partyDiscount)} tone="discount" />}
        {party && <TotalsRow label="Previous balance" value={formatAmount(previous)} />}
        <TotalDue label="Bill total" value={summary.total} />
        <TextField
          label="Paid now"
          type="text"
          inputMode="decimal"
          numeric
          prefix={appConfig.currencySymbol}
          placeholder="0.00"
          value={paid}
          onChange={(event) => setPaid(event.target.value.replace(/[^\d.]/g, ""))}
          hint={party ? `New balance ${formatMoney(newBalance)}${newBalance > previous ? ` · due ${dueOn}` : ""}` : "Pick a party to bill on credit"}
        />
        <div className="flex-1" />
        <Button variant="primary" size="xl" block shortcut={shortcuts.primaryAction} disabled={!summary.lines} onClick={save} className="mt-2">
          Save bill & print
        </Button>
        <Button variant="ghost" block shortcut={shortcuts.saveDraft} disabled={!summary.lines} onClick={onDraft}>
          Save as draft
        </Button>
      </div>
    </section>
  );
}
