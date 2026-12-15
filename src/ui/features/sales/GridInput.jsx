import cx from "../../../lib/cx";

export default function GridInput({ label, value, onCommit, onFocus, onEnter, className }) {
  return (
    <input
      key={value}
      type="text"
      inputMode="decimal"
      aria-label={label}
      defaultValue={value}
      onFocus={(event) => {
        event.target.select();
        onFocus?.();
      }}
      onBlur={(event) => {
        if (event.target.value !== String(value)) onCommit(event.target.value);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        onEnter();
      }}
      className={cx(
        "h-[30px] w-full min-w-14 rounded-sm border border-transparent bg-transparent px-1.5 text-right font-sans font-medium tabular-nums text-text hover:border-border focus:border-accent focus:bg-surface focus:shadow-[0_0_0_3px_var(--accent-ghost)] focus-visible:outline-none",
        className
      )}
    />
  );
}
