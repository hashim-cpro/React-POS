import { formatAmount, formatDay } from "../../../lib/format";
import { balanceText } from "./khataBalance";

const Amount = ({ value }) => <span className="text-right font-sans text-label tabular-nums text-text">{value ? formatAmount(value) : ""}</span>;

export default function StatementEntries({ khata }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-3 font-sans text-caption">
      <span className="text-text-muted">Entry</span>
      <span className="text-right text-text-muted">Debit</span>
      <span className="text-right text-text-muted">Credit</span>
      <span className="col-span-3 border-t py-2 text-text-muted">Opening · {balanceText(khata.opening)}</span>
      {khata.entries.map((entry) => (
        <div key={entry.id} className="col-span-3 grid grid-cols-subgrid border-t py-2">
          <span className="min-w-0">
            <span className="block truncate text-label text-text">
              {entry.kind} {entry.reference}
            </span>
            <span className="block tabular-nums text-text-muted">
              {formatDay(entry.date)} · {balanceText(entry.balance)}
            </span>
          </span>
          <Amount value={entry.debit} />
          <Amount value={entry.credit} />
        </div>
      ))}
      <span className="col-span-1 border-t py-2 text-label font-semibold text-text">Closing · {balanceText(khata.closing)}</span>
      <span className="border-t py-2 text-right text-label font-semibold tabular-nums text-text">{formatAmount(khata.totalDebit)}</span>
      <span className="border-t py-2 text-right text-label font-semibold tabular-nums text-text">{formatAmount(khata.totalCredit)}</span>
    </div>
  );
}
