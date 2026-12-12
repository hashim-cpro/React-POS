import cx from "../lib/cx";
import { fieldClass } from "./fieldClass";

const toOption = (option) => (typeof option === "object" ? option : { value: option, label: option });

export default function Select({ options, placeholder, className, ...props }) {
  return (
    <select className={cx(fieldClass, className)} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map(toOption).map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
