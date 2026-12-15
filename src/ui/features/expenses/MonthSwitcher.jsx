import { format, parseISO } from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { listShortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import useShortcut from "../../hooks/useShortcut";
import { comboLabels } from "../../../lib/keys";
import { shiftMonth } from "./expenseStats";

const stepTitle = (label, combo) => `${label} (${comboLabels(combo).join(" ")})`;

export default function MonthSwitcher({ month, onChange }) {
  const step = (amount) => onChange(shiftMonth(month, amount));
  useShortcut(listShortcuts.previousPeriod, () => step(-1));
  useShortcut(listShortcuts.nextPeriod, () => step(1));
  return (
    <div className="flex items-center gap-0.5">
      <Button variant="ghost" size="sm" icon={ChevronLeftIcon} aria-label="Previous month" title={stepTitle("Previous month", listShortcuts.previousPeriod)} aria-keyshortcuts="[" onClick={() => step(-1)} />
      <b className="min-w-[84px] text-center font-sans text-label text-text">{format(parseISO(`${month}-01`), "MMMM")}</b>
      <Button variant="ghost" size="sm" icon={ChevronRightIcon} aria-label="Next month" title={stepTitle("Next month", listShortcuts.nextPeriod)} aria-keyshortcuts="]" onClick={() => step(1)} />
    </div>
  );
}
