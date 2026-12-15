import cx from "../../lib/cx";
import KeyCombo from "./KeyCombo";

const actionTones = {
  default: "text-on-inverse",
  danger: "text-danger",
};

export default function BulkAction({ action }) {
  const Icon = action.icon;
  return (
    <button
      type="button"
      onClick={action.onClick}
      className={cx(
        "inline-flex h-control-sm shrink-0 items-center gap-2 rounded-md px-3 font-sans text-label-sm transition-colors duration-instant hover:bg-[color-mix(in_srgb,var(--border-strong)_30%,transparent)]",
        actionTones[action.tone ?? "default"]
      )}
    >
      {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
      {action.label}
      {action.shortcut && <KeyCombo combo={action.shortcut} tone="inherit" />}
    </button>
  );
}
