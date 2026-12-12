import { useEffect } from "react";
import { createPortal } from "react-dom";
import { XMarkIcon } from "@heroicons/react/24/outline";
import cx from "../lib/cx";
import IconButton from "./IconButton";
import Text from "./Text";

const sizes = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-5xl" };

export default function Modal({ title, size = "md", flush = false, onClose, children }) {
  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
      <div className="fixed inset-0 bg-overlay/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className={cx(
          "relative my-auto w-full overflow-hidden rounded-card bg-surface text-content shadow-popover",
          sizes[size],
          !flush && "p-6"
        )}
      >
        <IconButton icon={XMarkIcon} label="Close" onClick={onClose} className="absolute right-3 top-3 z-10" />
        {title && (
          <Text as="h2" variant="title" className="mb-6 pr-10">
            {title}
          </Text>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}
