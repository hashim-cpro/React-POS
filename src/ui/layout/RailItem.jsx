import { forwardRef } from "react";
import { Link } from "react-router-dom";
import KeyCombo from "../components/KeyCombo";
import cx from "../../lib/cx";
import EntryIcon from "./EntryIcon";

const RailItem = forwardRef(function RailItem(
  { as: Tag = Link, label, icon, shortcut, indicated = false, plainDivider = false, active = false, marked = false, lifted = false, highlighted = false, className, ...props },
  ref
) {
  return (
    <Tag
      ref={ref}
      data-rail-item={indicated ? "" : undefined}
      aria-current={active ? "page" : undefined}
      className={cx(
        "group relative my-[5px] flex h-[60px] w-[68px] flex-col items-center justify-center gap-1 rounded-sm font-sans text-nav-compact transition-colors duration-fast lg:h-rail-item-height lg:w-rail-item lg:text-nav focused:h-[60px] focused:w-[68px] focused:text-nav-compact",
        "before:absolute before:-top-[5px] before:left-1/2 before:w-[52px] before:-translate-x-1/2 before:border-t-[0.6px] before:border-rail-divider lg:before:w-[72px] focused:before:w-[52px]",
        plainDivider && "before:hidden",
        marked ? "text-on-accent" : "text-text",
        lifted && "z-[3] -translate-y-[3px] bg-surface-raised shadow-[var(--shadow-popover),inset_0_0_0_1px_var(--accent)]",
        highlighted && "bg-accent-ghost",
        !active && !lifted && "hover:bg-accent-ghost",
        className
      )}
      {...props}
    >
      <span className={cx("relative z-0 flex h-rail-disc w-rail-disc items-center justify-center rounded-full", !active && "group-hover:bg-surface")}>
        <EntryIcon icon={icon} className="h-rail-icon w-rail-icon text-icon" />
      </span>
      <span className="relative z-[2]">{label}</span>
      {shortcut && (
        <KeyCombo combo={shortcut} joined className="absolute right-1 top-1 z-[2] scale-90 opacity-0 transition duration-fast keys:scale-100 keys:opacity-100" />
      )}
    </Tag>
  );
});

export default RailItem;
