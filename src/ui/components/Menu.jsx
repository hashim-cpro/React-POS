import { forwardRef } from "react";
import cx from "../../lib/cx";

const ITEMS = "[data-menu-item]:not([disabled])";

const moveFocus = (event) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step || event.altKey) return;
  const items = [...event.currentTarget.querySelectorAll(ITEMS)];
  if (!items.length) return;
  event.preventDefault();
  const index = items.indexOf(document.activeElement);
  items[(index + step + items.length) % items.length].focus();
};

const Menu = forwardRef(function Menu({ label, className, children, ...props }, ref) {
  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      onKeyDown={moveFocus}
      className={cx("flex min-w-[240px] flex-col rounded-lg border bg-surface-raised p-1.5 shadow-popover contrast:border-2", className)}
      {...props}
    >
      {children}
    </div>
  );
});

export default Menu;
