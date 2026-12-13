import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";

const STEP = "flex h-full w-[30px] items-center justify-center text-text-secondary transition-colors duration-instant hover:bg-accent-ghost hover:text-text max-lg:w-touch-min [[data-density=large]_&]:w-11";

export default function QuantityStepper({ value, onChange, label }) {
  return (
    <span className="inline-flex h-control-sm items-center overflow-hidden rounded-md bg-field max-lg:h-touch-min [[data-density=large]_&]:h-11">
      <button type="button" className={STEP} aria-label={`Fewer ${label}`} onClick={() => onChange(value - 1)}>
        <MinusIcon className="h-4 w-4" aria-hidden="true" />
      </button>
      <input
        inputMode="numeric"
        aria-label={`Quantity of ${label}`}
        value={value}
        onFocus={(event) => event.target.select()}
        onChange={(event) => onChange(parseInt(event.target.value, 10) || 0)}
        className="h-full w-[34px] bg-transparent text-center font-sans text-cart tabular-nums [[data-density=large]_&]:w-10 [[data-density=large]_&]:text-[calc(16px*var(--fs-cart))] focus-visible:outline-none"
      />
      <button type="button" className={STEP} aria-label={`More ${label}`} onClick={() => onChange(value + 1)}>
        <PlusIcon className="h-4 w-4" aria-hidden="true" />
      </button>
    </span>
  );
}
