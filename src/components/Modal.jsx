import cx from "../lib/cx";
import CloseButton from "./CloseButton";

const variants = {
  panel: {
    frame: "flex items-center justify-center min-h-screen px-4",
    backdrop: "fixed inset-0 bg-overlay/50",
    panel: "relative bg-bg-secondary rounded-lg w-full",
    close: "",
  },
  dialog: {
    frame: "flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0",
    backdrop: "fixed inset-0 bg-overlay/50 transition-opacity",
    panel:
      "relative inline-block w-full max-w-md p-6 my-8 text-left align-middle transition-all transform bg-bg-secondary shadow-xl rounded-2xl",
    close: "focus:outline-none",
  },
};

export default function Modal({ variant = "panel", title, titleClassName = "text-xl font-bold mb-6", frameClassName, className, onClose, children }) {
  const styles = variants[variant];
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      <div className={cx(styles.frame, frameClassName)}>
        <div className={styles.backdrop} aria-hidden="true" />
        <div className={cx(styles.panel, className)}>
          <div className="absolute top-4 right-4">
            <CloseButton onClick={onClose} className={styles.close} />
          </div>
          {title && <h2 className={titleClassName}>{title}</h2>}
          {children}
        </div>
      </div>
    </div>
  );
}
