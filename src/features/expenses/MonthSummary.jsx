import Card from "../../components/Card";
import Money from "../../components/Money";
import { formatAmount, formatMonth, formatPercent } from "../../lib/format";
import { chartColors } from "../../theme/tokens";

const colorAt = (index) => chartColors[index % chartColors.length];

export default function MonthSummary({ month, total, totals }) {
  const sorted = [...totals].sort((a, b) => b.value - a.value);

  return (
    <Card className="flex flex-col gap-4 self-start">
      <div>
        <p className="font-sans text-caption text-text-muted">{formatMonth(`${month}-01`)}</p>
        <Money value={total} className="mt-1 block text-figure-lg text-text" />
      </div>
      {sorted.length > 0 && (
        <div className="flex h-3 overflow-hidden rounded-xs bg-surface-sunken" role="img" aria-label="Spending by category">
          {sorted.map((entry, index) => (
            <span key={entry.name} className="h-full" style={{ width: `${(entry.value / total) * 100}%`, background: colorAt(index) }} />
          ))}
        </div>
      )}
      <ul className="flex flex-col">
        {sorted.map((entry, index) => (
          <li key={entry.name} className="flex items-center gap-2 border-t py-2 font-sans text-body-sm">
            <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: colorAt(index) }} aria-hidden="true" />
            <span className="flex-1 text-text">{entry.name}</span>
            <span className="text-text-muted">{formatPercent((entry.value / total) * 100)}</span>
            <span className="w-24 text-right font-medium tabular-nums text-text">{formatAmount(entry.value)}</span>
          </li>
        ))}
        {sorted.length === 0 && <li className="border-t py-3 font-sans text-body-sm text-text-muted">Nothing spent this month yet.</li>}
      </ul>
    </Card>
  );
}
