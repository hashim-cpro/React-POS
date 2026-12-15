import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import { listShortcuts } from "../../app/shortcuts";
import MenuItem from "../../components/MenuItem";
import cx from "../../../lib/cx";
import { matchesCombo } from "../../../lib/keys";
import ColumnGrip from "./ColumnGrip";

export default function ColumnRow({ column, locked, dragging, onToggle, onMove, onGrab }) {
  const Eye = column.hidden ? EyeSlashIcon : EyeIcon;
  return (
    <MenuItem
      tone={column.hidden ? "off" : "default"}
      data-field={column.field}
      aria-pressed={!column.hidden}
      disabled={locked}
      onClick={onToggle}
      onPointerDown={onGrab}
      onKeyDown={(event) => {
        if (matchesCombo(event, listShortcuts.moveUp)) onMove(event, -1);
        if (matchesCombo(event, listShortcuts.moveDown)) onMove(event, 1);
      }}
      className={cx("min-h-8 touch-none", dragging && "-translate-y-0.5 bg-surface shadow-[var(--shadow-popover),inset_0_0_0_1px_var(--accent)]")}
      glyph={<ColumnGrip />}
      trailing={
        <span className={cx("ml-auto inline-flex h-7 w-7 items-center justify-center rounded-sm", column.hidden ? "text-text-placeholder" : "text-text-muted")}>
          <Eye className="h-4 w-4" aria-label={column.hidden ? "Show" : "Hide"} />
        </span>
      }
    >
      <span className="truncate">{column.fieldDef.name}</span>
    </MenuItem>
  );
}
