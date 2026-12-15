import { forwardRef } from "react";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import cx from "../../lib/cx";
import KeyCombo from "./KeyCombo";

const tones = {
  default: "text-text",
  danger: "text-danger-text [&>svg]:text-danger-text",
  off: "text-text-muted",
};

const MenuItem = forwardRef(function MenuItem(
  { icon: Icon, glyph, value, count, chevron = false, shortcut, tone = "default", active = false, trailing, role = "menuitem", className, children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      role={role}
      data-menu-item=""
      className={cx(
        "flex min-h-[34px] w-full shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm px-2.5 text-left font-sans text-label font-normal transition-colors duration-instant hover:bg-accent-ghost focus-visible:bg-accent-soft focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-[0.45] [&>svg]:shrink-0 [&>svg]:text-text-muted",
        tones[tone],
        active && "bg-accent-soft hover:bg-accent-soft",
        className
      )}
      {...props}
    >
      {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
      {glyph}
      {children}
      {value !== undefined && <span className="ml-auto font-sans text-body-sm text-text-muted">{value}</span>}
      {count !== undefined && <span className="ml-auto font-sans text-caption tabular-nums text-text-muted">{count}</span>}
      {shortcut && <KeyCombo combo={shortcut} className="ml-auto" />}
      {trailing}
      {chevron && <ChevronRightIcon className={cx("-mr-1 h-4 w-4 !text-text-placeholder", value === undefined && "ml-auto")} aria-hidden="true" />}
    </button>
  );
});

export default MenuItem;
