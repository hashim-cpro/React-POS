import cx from "../../lib/cx";

export default function TypeGlyph({ accent = false, children }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-sm border text-[11px] font-semibold leading-none tabular-nums",
        accent ? "border-accent-soft bg-accent-ghost font-mono italic text-accent-text" : "bg-surface font-sans text-text-secondary"
      )}
    >
      {children}
    </span>
  );
}
