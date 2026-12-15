import { useState } from "react";
import TextField from "../../components/TextField";
import { formatDay } from "../../../lib/format";
import parseDateShorthand from "../../../lib/dateShorthand";

const display = (value) => (value ? formatDay(value) : "Today");

export default function BillDateField({ value, onChange }) {
  const [text, setText] = useState(null);
  const [error, setError] = useState(null);

  const commit = () => {
    if (text === null) return;
    const date = parseDateShorthand(text);
    if (!date) {
      setError("Type a date like 12 Dec, T or Y");
      return;
    }
    setError(null);
    setText(null);
    onChange(date.toISOString());
  };

  return (
    <TextField
      label="Date"
      autoComplete="off"
      value={text ?? display(value)}
      error={error}
      title="T = today, Y = yesterday, +1 or −1 for days around today, or a date like 12 Dec"
      onFocus={(event) => {
        setText(display(value));
        event.target.select();
      }}
      onChange={(event) => setText(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit();
      }}
    />
  );
}
