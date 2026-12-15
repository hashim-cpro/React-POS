import cx from "../../lib/cx";
import KeyCombo from "./KeyCombo";

export default function Field({ label, hint, error, shortcut, htmlFor, className, children }) {
  return (
    <div className={cx("flex min-w-0 flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={htmlFor} className="flex items-center gap-1.5 font-sans text-label-sm text-text-secondary">
          {label}
          {shortcut && <KeyCombo combo={shortcut} className="ml-auto" />}
        </label>
      )}
      {children}
      {error && <p className="font-sans text-caption font-medium text-danger-text">{error}</p>}
      {!error && hint && <p className="font-sans text-caption text-text-muted">{hint}</p>}
    </div>
  );
}
