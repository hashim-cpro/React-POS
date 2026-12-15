import { useEffect, useRef } from "react";
import { shortcuts } from "../../app/shortcuts";
import useFocusTrap from "../../hooks/useFocusTrap";
import useShortcut from "../../hooks/useShortcut";
import NavEditor from "./NavEditor";

const KEEP_OPEN = "[data-rail], [role='status']";

export default function NavEditorSidePanel({ onClose }) {
  const panelRef = useRef(null);
  useFocusTrap(panelRef);
  useShortcut(shortcuts.close, onClose);

  useEffect(() => {
    const closeOutside = (event) => {
      if (!panelRef.current?.contains(event.target) && !event.target.closest?.(KEEP_OPEN)) onClose();
    };
    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, [onClose]);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Customise navigation"
      tabIndex={-1}
      className="fixed left-[calc(var(--size-rail-compact)+33px)] top-4 z-popover w-[360px] focus-visible:outline-none lg:left-[calc(var(--size-rail)+33px)] focused:left-[calc(var(--size-rail-compact)+33px)]"
    >
      <NavEditor framed className="max-h-[calc(100dvh-32px)] overflow-y-auto" />
    </div>
  );
}
