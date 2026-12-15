import { forwardRef, useState } from "react";
import Input from "../../components/Input";
import evaluateArithmetic from "../../../lib/arithmetic";

const NumberCell = forwardRef(function NumberCell({ value, onChange, onEnter, format, ghost = false, invalid = false, label, placeholder, className }, ref) {
  const [editing, setEditing] = useState(false);
  const shown = !editing && format && value !== "" && value !== null && value !== undefined ? format(Number(value)) : value ?? "";

  const settle = () => {
    const result = evaluateArithmetic(value);
    if (result !== null && String(result) !== String(value)) onChange(String(result));
  };

  return (
    <Input
      ref={ref}
      size="cell"
      numeric
      ghost={ghost}
      invalid={invalid}
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      placeholder={placeholder}
      value={shown}
      onChange={(event) => onChange(event.target.value)}
      onFocus={(event) => {
        const field = event.target;
        setEditing(true);
        requestAnimationFrame(() => field.select());
      }}
      onBlur={() => {
        setEditing(false);
        settle();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        settle();
        onEnter?.();
      }}
      className={className}
    />
  );
});

export default NumberCell;
