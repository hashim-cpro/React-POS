import { forwardRef } from "react";
import cx from "../../../lib/cx";
import EntryIcon from "../../layout/EntryIcon";

const NavEditorRow = forwardRef(function NavEditorRow({ entry, grip = false, off = false, lifted = false, dropBefore = false, meta, action, className, ...props }, ref) {
  return (
    <div
      ref={ref}
      className={cx(
        "grid min-h-10 grid-cols-[12px_28px_minmax(0,1fr)_auto_52px] items-center gap-2.5 rounded-sm pl-2.5 pr-1.5 font-sans text-label transition-colors duration-instant hover:bg-accent-ghost",
        off ? "text-text-muted" : "text-text",
        lifted && "-translate-y-0.5 bg-surface shadow-[var(--shadow-popover),inset_0_0_0_1px_var(--accent)]",
        dropBefore && "shadow-[inset_0_2px_0_var(--accent)]",
        className
      )}
      {...props}
    >
      <span className={cx("w-3 font-sans text-[12px] font-bold leading-none tracking-[-2px] text-text-placeholder", grip && "cursor-grab")} aria-hidden="true">
        {grip && "⋮⋮"}
      </span>
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-sunken text-icon">
        <EntryIcon icon={entry.icon} className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0">
        <span className="block truncate">{entry.label}</span>
        {entry.kind === "view" || !grip ? <span className="block truncate font-sans text-caption font-normal text-text-muted">{entry.sub}</span> : null}
      </span>
      <span className="flex items-center">{meta}</span>
      <span className="flex justify-end">{action}</span>
    </div>
  );
});

export default NavEditorRow;
