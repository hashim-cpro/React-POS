import { useRef } from "react";
import useFocusTrap from "../hooks/useFocusTrap";
import cx from "../../lib/cx";

export default function Overlay({ as: Panel = "div", label, className, panelClassName, onClose, children, ...props }) {
  const panelRef = useRef(null);
  useFocusTrap(panelRef);

  const closeOnEscape = (event) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    onClose();
  };

  return (
    <div
      className={cx("fixed inset-0 z-dialog flex bg-scrim", className)}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <Panel
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onKeyDown={closeOnEscape}
        className={cx("focus-visible:outline-none", panelClassName)}
        {...props}
      >
        {children}
      </Panel>
    </div>
  );
}
