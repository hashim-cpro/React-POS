import { forwardRef, useId } from "react";
import Field from "./Field";
import Input from "./Input";

const TextField = forwardRef(function TextField({ as: Control = Input, label, hint, error, shortcut, className, ...props }, ref) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} shortcut={shortcut} htmlFor={id} className={className}>
      <Control ref={ref} id={id} invalid={error ? true : undefined} {...props} />
    </Field>
  );
});

export default TextField;
