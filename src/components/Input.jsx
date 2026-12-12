import { useId } from "react";
import cx from "../lib/cx";
import { fieldClass } from "./fieldClass";

export default function Input({ suggestions, className, ...props }) {
  const listId = useId();
  return (
    <>
      <input list={suggestions && listId} className={cx(fieldClass, className)} {...props} />
      {suggestions && (
        <datalist id={listId}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      )}
    </>
  );
}
