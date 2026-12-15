import Card from "../../components/Card";
import { formatAmount, formatPercent } from "../../../lib/format";
import { swatchColor } from "../views/fields";

const changeText = (entry, previousLabel) => {
  if (entry.isNew) return "new";
  if (!entry.change) return `= ${previousLabel}`;
  return `${entry.change > 0 ? "▲" : "▼"} ${formatPercent(Math.abs(entry.change) * 100)}`;
};

export default function CategoryBreakdown({ entries, swatches, previousLabel, activeCategory, onPick }) {
  return (
    <Card padding="none" className="p-[18px]">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="font-sans text-[calc(15px*var(--fs-ui))] font-semibold leading-[calc(26px*var(--fs-ui))] text-text">By category</h2>
        <span className="ml-auto font-sans text-caption text-text-muted">click to filter</span>
      </div>
      {entries.length === 0 ? (
        <p className="border-t py-3 font-sans text-body-sm text-text-muted">Nothing spent this month yet.</p>
      ) : (
        <>
          <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-[5px]" role="img" aria-label="Spending by category">
            {entries.map((entry) => (
              <span key={entry.name} className="block h-full" style={{ width: `${entry.share * 100}%`, background: swatchColor(entry.name, swatches) }} />
            ))}
          </div>
          <div className="mt-2.5 grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-2.5">
            {entries.map((entry) => (
              <button
                key={entry.name}
                type="button"
                aria-pressed={activeCategory === entry.name}
                onClick={() => onPick(entry.name)}
                className="col-span-4 grid grid-cols-subgrid items-center border-t py-[7px] text-left transition-colors duration-instant hover:bg-accent-ghost aria-pressed:bg-accent-soft"
              >
                <span className="h-2 w-2 rounded-[2px]" style={{ background: swatchColor(entry.name, swatches) }} aria-hidden="true" />
                <span className="truncate font-sans text-[calc(13px*var(--fs-ui))] font-medium leading-[calc(18px*var(--fs-ui))] text-text">{entry.name}</span>
                <span className="text-right font-sans text-caption tabular-nums text-text-muted">
                  {formatPercent(entry.share * 100)} · {changeText(entry, previousLabel)}
                </span>
                <span className="min-w-[72px] text-right font-sans text-[calc(13px*var(--fs-ui))] font-medium tabular-nums leading-[calc(18px*var(--fs-ui))] text-text">{formatAmount(entry.value)}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
