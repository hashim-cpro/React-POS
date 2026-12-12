import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";
import IconButton from "./IconButton";
import Input from "./Input";

export default function QuantityStepper({ value, onChange, min = 1, max }) {
  return (
    <div className="flex items-center gap-1">
      <IconButton icon={MinusIcon} label="Decrease" onClick={() => onChange(value - 1)} disabled={value <= min} />
      <Input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-14 px-1 text-center"
      />
      <IconButton
        icon={PlusIcon}
        label="Increase"
        onClick={() => onChange(value + 1)}
        disabled={max !== undefined && value >= max}
      />
    </div>
  );
}
