import cx from "../../lib/cx";
import KeyCombo from "./KeyCombo";

const heights = {
  sm: "h-7",
  md: "h-[34px] [[data-density=large]_&]:h-12 [[data-density=large]_&]:px-4 [[data-density=large]_&]:text-label-lg [[data-density=large]_&]:font-medium",
};

const selectedTones = {
  accent: "bg-accent text-on-accent",
  wholesale: "bg-wholesale text-on-wholesale",
};

export default function SegmentedControl({ label, options, value, onChange, size = "md", block = false, className }) {
  const move = (event, step) => {
    const index = options.findIndex((option) => option.value === value);
    const next = options[(index + step + options.length) % options.length];
    event.preventDefault();
    onChange(next.value);
    event.currentTarget.parentElement.querySelector(`[data-value="${next.value}"]`)?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowRight") move(event, 1);
    if (event.key === "ArrowLeft") move(event, -1);
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx("max-w-full flex-wrap gap-[3px] rounded-md border bg-surface-sunken p-[3px]", block ? "flex" : "inline-flex", className)}
    >
      {options.map(({ value: optionValue, label: optionLabel, icon: Icon, shortcut, tone = "accent" }) => {
        const selected = optionValue === value;
        return (
          <button
            key={optionValue}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={Icon && !optionLabel ? optionValue : undefined}
            data-value={optionValue}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(optionValue)}
            onKeyDown={handleKeyDown}
            className={cx(
              "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-sans text-label transition-colors duration-instant",
              heights[size],
              block ? "flex-1 px-2" : "px-3",
              selected ? selectedTones[tone] : "text-text-secondary hover:bg-accent-ghost hover:text-text"
            )}
          >
            {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
            {optionLabel}
            {shortcut && <KeyCombo combo={shortcut} tone={selected ? "inherit" : undefined} />}
          </button>
        );
      })}
    </div>
  );
}
