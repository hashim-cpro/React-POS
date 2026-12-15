import { XMarkIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../app/shortcuts";
import cx from "../../lib/cx";
import Button from "./Button";
import Form from "./Form";
import Overlay from "./Overlay";

const placements = {
  center: {
    overlay: "items-end justify-center md:items-center md:p-6",
    panel: "max-h-[92dvh] rounded-t-xl md:rounded-xl",
  },
  side: {
    overlay: "items-stretch justify-center xl:justify-end xl:p-2",
    panel: "h-full xl:w-[420px] xl:max-w-none xl:rounded-lg",
  },
};

const widths = { sm: "md:max-w-[400px]", md: "md:max-w-[560px]", lg: "md:max-w-[800px]" };

export default function Dialog({
  title,
  description,
  size = "sm",
  placement = "center",
  onClose,
  onSubmit,
  submitLabel,
  submitting = false,
  footer,
  headerAction,
  children,
}) {
  const styles = placements[placement];
  return (
    <Overlay
      as={onSubmit ? Form : "div"}
      label={title}
      onClose={onClose}
      onSubmit={onSubmit}
      className={styles.overlay}
      panelClassName={cx(
        "flex w-full flex-col overflow-hidden bg-surface-raised shadow-dialog contrast:border-2 contrast:border-border",
        styles.panel,
        widths[size]
      )}
    >
      {placement === "center" && <span className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-sm bg-border-strong md:hidden" aria-hidden="true" />}
      <header className="flex items-center gap-3 px-6 pt-5">
        <div className="min-w-0 flex-1">
          <h2 className="font-sans text-title-2 text-text">{title}</h2>
          {description && <p className="mt-0.5 font-sans text-body-sm text-text-muted">{description}</p>}
        </div>
        {headerAction}
        <Button variant="ghost" size="sm" icon={XMarkIcon} aria-label="Close" onClick={onClose} />
      </header>
      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto px-6 py-4 text-text-secondary">{children}</div>
      {(footer || submitLabel) && (
        <footer className="flex justify-end gap-2 border-t px-6 py-4 max-md:[&>*]:flex-1">
          {footer ?? (
            <>
              <Button variant="ghost" shortcut={shortcuts.close} onClick={onClose} className="max-md:hidden">
                Cancel
              </Button>
              <Button type="submit" variant="primary" shortcut={shortcuts.submit} disabled={submitting}>
                {submitLabel}
              </Button>
            </>
          )}
        </footer>
      )}
    </Overlay>
  );
}
