import { format } from "date-fns";
import Card from "../../components/Card";
import cx from "../../../lib/cx";

const RECENT_DAYS = 2;
const MIN_HEIGHT = 2;

export default function DailySpend({ days, start, isCurrentMonth }) {
  const peak = Math.max(...days.map((entry) => entry.value), 0);
  const last = days.length;
  return (
    <Card padding="none" className="p-[18px]">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="font-sans text-[calc(15px*var(--fs-ui))] font-semibold leading-[calc(26px*var(--fs-ui))] text-text">Daily spend</h2>
        <span className="ml-auto font-sans text-caption text-text-muted">
          1–{last} {format(start, "MMM")}
        </span>
      </div>
      <div className="flex h-[84px] gap-[3px] border-b" role="img" aria-label="Spending per day">
        {days.map((entry) => (
          <span
            key={entry.day}
            title={`${format(entry.date, "d MMM")} · ${entry.value.toFixed(2)}`}
            className={cx("flex-1 self-end rounded-t-[2px]", isCurrentMonth && entry.day > last - RECENT_DAYS ? "bg-chart-1" : "bg-chart-6", !entry.value && "opacity-[0.35]")}
            style={{ height: `${peak ? Math.max(MIN_HEIGHT, (entry.value / peak) * 100) : MIN_HEIGHT}%` }}
          />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between font-sans text-caption text-text-muted">
        <span>1</span>
        <span>{last}</span>
      </div>
    </Card>
  );
}
