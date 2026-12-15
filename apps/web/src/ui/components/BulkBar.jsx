import { XMarkIcon } from "@heroicons/react/24/outline";
import cx from "../../lib/cx";
import Checkbox from "./Checkbox";
import BulkAction from "./BulkAction";
import BulkSeparator from "./BulkSeparator";

export default function BulkBar({ count, actions, phoneLimit = 3, onMore, onClear, className }) {
  const safe = actions.filter((action) => action.tone !== "danger");
  const destructive = actions.filter((action) => action.tone === "danger");
  return (
    <div
      role="toolbar"
      aria-label={`${count} selected`}
      className={cx(
        "inline-flex max-w-full items-center gap-0.5 whitespace-nowrap rounded-lg bg-inverse py-1.5 pl-2 pr-1.5 font-sans text-label-sm text-on-inverse shadow-popover",
        className
      )}
    >
      <span className="inline-flex items-center gap-2 pl-1 pr-2.5">
        <Checkbox checked tone="inverse" />
        {count} selected
      </span>
      <BulkSeparator />
      {safe.map((action, index) => (
        <span key={action.label} className={cx(index >= phoneLimit && "max-md:hidden")}>
          <BulkAction action={action} />
        </span>
      ))}
      {onMore && safe.length > phoneLimit && (
        <span className="md:hidden">
          <BulkAction action={{ label: "⋯", onClick: onMore }} />
        </span>
      )}
      {destructive.length > 0 && <BulkSeparator />}
      {destructive.map((action) => (
        <BulkAction key={action.label} action={action} />
      ))}
      <button
        type="button"
        aria-label="Clear selection"
        onClick={onClear}
        className="inline-flex h-control-sm w-control-sm shrink-0 items-center justify-center rounded-md text-on-inverse hover:bg-[color-mix(in_srgb,var(--border-strong)_30%,transparent)]"
      >
        <XMarkIcon className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
