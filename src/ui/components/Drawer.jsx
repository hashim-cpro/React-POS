import { useEffect, useRef } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../app/shortcuts";
import cx from "../../lib/cx";
import Button from "./Button";
import Form from "./Form";

const FOCUS_ORDER = ["[data-autofocus]", "input:not([disabled]):not([type='hidden']), select, textarea"];

export default function Drawer({ title, description, onClose, onSubmit, submitLabel, className, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    FOCUS_ORDER.map((selector) => ref.current?.querySelector(selector)).find(Boolean)?.focus();
    return () => opener?.focus?.();
  }, []);

  return (
    <Form
      ref={ref}
      aria-label={title}
      onSubmit={onSubmit}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        event.preventDefault();
        onClose();
      }}
      className={cx("flex min-h-0 w-full flex-col overflow-hidden rounded-lg border bg-surface shadow-card", className)}
    >
      <header className="flex items-start gap-3 border-b px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 className="font-sans text-title-3 text-text">{title}</h2>
          {description && <p className="mt-0.5 font-mono text-caption text-text-muted">{description}</p>}
        </div>
        <Button variant="ghost" size="sm" icon={XMarkIcon} aria-label="Close" onClick={onClose} />
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-5 py-4 text-text-secondary">{children}</div>
      <footer className="flex justify-end gap-2 border-t px-5 py-3">
        <Button variant="ghost" size="sm" shortcut={shortcuts.close} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm" shortcut={shortcuts.submit}>
          {submitLabel}
        </Button>
      </footer>
    </Form>
  );
}
