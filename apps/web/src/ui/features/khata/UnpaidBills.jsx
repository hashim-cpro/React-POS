import Badge from "../../components/Badge";
import { countLabel, formatAmount, formatDay } from "../../../lib/format";

export default function UnpaidBills({ bills }) {
  if (!bills.length) return <p className="font-sans text-caption text-text-muted">Nothing unpaid.</p>;
  return (
    <ul aria-label={countLabel(bills.length, "unpaid bill")} className="m-0 list-none p-0">
      {bills.map((bill) => (
        <li key={bill.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 border-t py-2">
          <span className="flex min-w-0 items-center gap-2 font-sans text-label text-text">
            <span className="truncate">{bill.number}</span>
            {bill.reference && <span className="truncate font-mono text-caption text-text-muted">{bill.reference}</span>}
          </span>
          <span className="col-start-2 row-span-2 row-start-1 self-center text-right font-sans text-label font-semibold tabular-nums text-text">{formatAmount(bill.remaining)}</span>
          <span className="flex items-center gap-2 font-sans text-caption tabular-nums text-text-muted">
            {formatDay(bill.date)} · due {formatDay(bill.dueOn)}
            {bill.paid > 0 && ` · ${formatAmount(bill.paid)} of ${formatAmount(bill.amount)} paid`}
            {bill.overdueDays > 0 && <Badge tone="warning">{countLabel(bill.overdueDays, "day")} late</Badge>}
          </span>
        </li>
      ))}
    </ul>
  );
}
