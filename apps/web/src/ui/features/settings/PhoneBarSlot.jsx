import { PlusIcon } from "@heroicons/react/24/outline";
import cx from "../../../lib/cx";
import EntryIcon from "../../layout/EntryIcon";

export default function PhoneBarSlot({ entry, fixed = false, choices = [], onChange }) {
  return (
    <label
      className={cx(
        "relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-md border px-1 py-2 font-sans text-[11px] font-medium leading-[14px]",
        fixed && "border-accent bg-accent-ghost text-accent-text",
        !fixed && entry && "border-border bg-surface text-text",
        !fixed && !entry && "border-dashed border-border-strong text-text-muted"
      )}
    >
      {entry ? <EntryIcon icon={entry.icon} className="h-5 w-5" /> : <PlusIcon className="h-4 w-4" aria-hidden="true" />}
      <span className="max-w-full truncate">{entry ? entry.label : "Empty"}</span>
      {!fixed && (
        <select
          aria-label={`Phone bar slot: ${entry ? entry.label : "empty"}`}
          value={entry?.key ?? ""}
          onChange={(event) => onChange(choices.find((choice) => choice.key === event.target.value) ?? null)}
          className="absolute inset-0 cursor-pointer opacity-0"
        >
          <option value="">Empty</option>
          {choices.map((choice) => (
            <option key={choice.key} value={choice.key}>
              {choice.label}
            </option>
          ))}
        </select>
      )}
    </label>
  );
}
