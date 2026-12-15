import cx from "../../lib/cx";
import EntryIcon from "./EntryIcon";

export default function LauncherTile({ entry, detail, pinned, cursor, onOpen, onHover }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={onOpen}
      onMouseMove={onHover}
      className={cx(
        "flex min-w-0 items-center gap-2.5 rounded-md border bg-surface px-3 py-2.5 text-left transition-colors duration-instant hover:bg-accent-ghost",
        cursor && "outline outline-2 -outline-offset-1 outline-focus"
      )}
    >
      <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-surface-sunken text-icon">
        <EntryIcon icon={entry.icon} className="h-[18px] w-[18px]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-sans text-label text-text">{entry.label}</span>
        <span className="truncate font-sans text-caption text-text-muted">{detail}</span>
      </span>
      {pinned && <span className="font-sans text-caption font-medium text-accent-text">Pinned</span>}
    </button>
  );
}
