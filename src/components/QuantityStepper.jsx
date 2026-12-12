import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";
import Input from "./Input";

const stepClass = "p-1 hover:bg-bg-tertiary rounded";

export default function QuantityStepper({ value, onChange }) {
  return (
    <div className="flex items-center space-x-1">
      <button type="button" className={stepClass} onClick={() => onChange(value - 1)}>
        <MinusIcon className="h-4 w-4" />
      </button>
      <Input
        type="number"
        value={value}
        className="w-12 text-center"
        onChange={(event) => onChange(parseInt(event.target.value, 10))}
        min="1"
      />
      <button type="button" className={stepClass} onClick={() => onChange(value + 1)}>
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
