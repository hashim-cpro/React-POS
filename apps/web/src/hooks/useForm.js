import { useCallback, useState } from "react";

export default function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);

  const setValue = useCallback(
    (name, value) => setValues((current) => ({ ...current, [name]: value })),
    []
  );

  const field = (name) => ({
    name,
    value: values[name] ?? "",
    onChange: (event) => setValue(name, event.target.value),
  });

  return { values, setValue, field };
}
