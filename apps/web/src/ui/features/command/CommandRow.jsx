import HighlightedText from "../../components/HighlightedText";
import KeyCombo from "../../components/KeyCombo";
import EntryIcon from "../../layout/EntryIcon";
import cx from "../../../lib/cx";

export default function CommandRow({ command, query, groupStart, selected, onHover, onRun }) {
  return (
    <li role="presentation">
      {groupStart && <p className="px-2.5 pb-1 pt-2.5 font-sans text-overline uppercase text-text-muted">{command.group}</p>}
      <button
        type="button"
        role="option"
        tabIndex={-1}
        aria-selected={selected}
        onMouseMove={onHover}
        onClick={onRun}
        className={cx("flex min-h-11 w-full items-center gap-3 rounded-sm px-2.5 py-1.5 text-left", selected && "bg-accent-soft")}
      >
        {command.icon && <EntryIcon icon={command.icon} className="h-5 w-5 shrink-0 text-icon" />}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={cx("truncate font-text text-table text-text", selected && "font-bold")}>
            <HighlightedText text={command.label} query={query} />
          </span>
          {command.detail && <span className="truncate font-sans text-caption text-text-muted">{command.detail}</span>}
        </span>
        {command.trailing && <span className="font-sans text-cart text-text">{command.trailing}</span>}
        {command.shortcut && <KeyCombo combo={command.shortcut} />}
      </button>
    </li>
  );
}
