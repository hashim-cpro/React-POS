import { forwardRef, useId } from "react";
import TextField from "./TextField";

const SuggestField = forwardRef(function SuggestField({ suggestions, ...props }, ref) {
  const listId = useId();
  return (
    <>
      <TextField ref={ref} list={listId} autoComplete="off" {...props} />
      <datalist id={listId}>
        {suggestions.map((suggestion) => (
          <option key={suggestion} value={suggestion} />
        ))}
      </datalist>
    </>
  );
});

export default SuggestField;
