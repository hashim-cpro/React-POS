import cx from "../../lib/cx";

export default function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx("relative h-6 w-10 shrink-0 rounded-full transition-colors duration-fast", checked ? "bg-accent" : "bg-border-strong")}
    >
      <span
        className={cx(
          "absolute left-[3px] top-[3px] h-[18px] w-[18px] rounded-full bg-surface transition-transform duration-fast",
          checked && "translate-x-4"
        )}
      />
    </button>
  );
}
