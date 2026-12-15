import { CheckIcon } from "@heroicons/react/24/outline";
import cx from "../../lib/cx";

const tones = {
  default: "border-border-strong",
  inverse: "border-on-inverse",
};

export default function Checkbox({ checked, mixed = false, label, tone = "default", onToggle, className }) {
  const on = checked || mixed;
  const Tag = onToggle ? "button" : "span";
  return (
    <Tag
      type={onToggle ? "button" : undefined}
      role={onToggle ? "checkbox" : undefined}
      aria-checked={onToggle ? (mixed ? "mixed" : Boolean(checked)) : undefined}
      aria-label={onToggle ? label : undefined}
      aria-hidden={onToggle ? undefined : "true"}
      tabIndex={onToggle ? -1 : undefined}
      onClick={
        onToggle &&
        ((event) => {
          event.stopPropagation();
          onToggle(event);
        })
      }
      className={cx(
        "inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-xs border-[1.5px] align-middle text-on-accent",
        on ? "border-accent bg-accent" : tones[tone],
        className
      )}
    >
      {checked && <CheckIcon className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
      {mixed && !checked && <span className="h-0.5 w-2 rounded-full bg-current" aria-hidden="true" />}
    </Tag>
  );
}
