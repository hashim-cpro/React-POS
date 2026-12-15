import { forwardRef } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import cx from "../../../lib/cx";
import ViewGlyph from "./ViewGlyph";

const countTones = {
  warning: "text-warning-text",
  danger: "text-danger-text",
};

const ViewTab = forwardRef(function ViewTab({ view, active, count, draft, dragging, dropBefore, optionsOpen, onSelect, onOptions, onContextMenu, onPointerDown }, optionsRef) {
  return (
    <span
      data-view={view.id}
      onContextMenu={onContextMenu}
      onPointerDown={onPointerDown}
      className={cx(
        "relative inline-flex h-[30px] shrink-0 items-center rounded-md border font-sans text-label-sm transition-[color,background-color,transform] duration-instant",
        active ? "border-border-strong bg-surface text-text" : "border-transparent text-text-secondary hover:bg-accent-ghost hover:text-text",
        dragging && "z-[1] -translate-y-0.5 border-accent bg-surface-raised shadow-popover"
      )}
    >
      {dropBefore && <span className="absolute -left-[3px] bottom-1 top-1 w-0.5 rounded-full bg-accent" aria-hidden="true" />}
      <button
        type="button"
        role="tab"
        aria-selected={active}
        onClick={onSelect}
        className={cx("inline-flex h-full items-center gap-1.5 whitespace-nowrap rounded-md pl-2.5 focus-visible:-outline-offset-2", active ? "pr-1" : "pr-2.5")}
      >
        <ViewGlyph layout={view.layout} className={active ? "text-text" : "text-text-muted"} />
        {view.name}
        {count !== undefined && <span className={cx("font-medium tabular-nums", (count > 0 && countTones[view.countTone]) || "text-text-muted")}>{count}</span>}
        {draft && <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-label="Unsaved changes" />}
      </button>
      {active && (
        <button
          ref={optionsRef}
          type="button"
          aria-label="View options"
          aria-haspopup="menu"
          aria-expanded={optionsOpen}
          onClick={onOptions}
          className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-sm text-text-muted hover:bg-accent-ghost hover:text-text"
        >
          <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </span>
  );
});

export default ViewTab;
