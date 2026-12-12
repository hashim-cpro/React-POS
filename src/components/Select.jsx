import cx from "../lib/cx";

const toOption = (option) => (typeof option === "object" ? option : { value: option, label: option });

export default function Select({ options, placeholder, className, ...props }) {
  return (
    <select className={cx("input", className)} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map(toOption).map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
