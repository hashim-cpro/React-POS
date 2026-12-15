import cx from "../../lib/cx";
import Overlay from "./Overlay";

export default function Sheet({ label, onClose, className, children }) {
  return (
    <Overlay
      label={label}
      onClose={onClose}
      className="items-end"
      panelClassName={cx(
        "flex max-h-[88dvh] w-full flex-col gap-3.5 overflow-y-auto rounded-t-xl bg-surface-raised px-4 pb-[calc(16px+env(safe-area-inset-bottom))] pt-2 shadow-dialog",
        className
      )}
    >
      <span className="mx-auto mb-1 h-1 w-10 shrink-0 rounded-sm bg-border-strong" aria-hidden="true" />
      {children}
    </Overlay>
  );
}
