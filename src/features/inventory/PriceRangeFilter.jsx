import { useCallback, useRef, useState } from "react";
import Button from "../../components/Button";
import Popover from "../../components/Popover";
import TextField from "../../components/TextField";
import { appConfig } from "../../app/config";
import useClickOutside from "../../hooks/useClickOutside";

const rangeLabel = (min, max) => {
  if (min === "" && max === "") return "Price: any";
  if (max === "") return `Price: ${min}+`;
  return `Price: ${min || 0}–${max}`;
};

export default function PriceRangeFilter({ minField, maxField }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(containerRef, close, open);

  return (
    <div ref={containerRef} className="relative">
      <Button size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
        {rangeLabel(minField.value, maxField.value)}
      </Button>
      {open && (
        <Popover className="left-0 right-auto grid w-64 grid-cols-2 gap-3 p-3">
          <TextField label="From" type="number" min="0" numeric prefix={appConfig.currencySymbol} size="sm" {...minField} />
          <TextField label="To" type="number" min="0" numeric prefix={appConfig.currencySymbol} size="sm" {...maxField} />
        </Popover>
      )}
    </div>
  );
}
