import { appConfig } from "../../../lib/appConfig";
import Select from "../../components/Select";
import Switch from "../../components/Switch";
import Field from "../../components/Field";
import TextField from "../../components/TextField";

const INPUT_TYPES = {
  number: { type: "number", step: "any", numeric: true },
  money: { type: "number", step: "0.01", numeric: true, prefix: appConfig.currencySymbol },
  date: { type: "date" },
  link: { type: "text" },
  text: { type: "text" },
};

export default function FieldInput({ field, value, onChange }) {
  if (field.type === "checkbox") {
    return (
      <Field label={field.name}>
        <Switch checked={Boolean(value)} onChange={onChange} label={field.name} />
      </Field>
    );
  }
  if (field.type === "select") {
    return <TextField as={Select} label={field.name} options={field.options ?? []} placeholder="None" value={value ?? ""} onChange={(event) => onChange(event.target.value || null)} />;
  }
  if (field.type === "tags") {
    return (
      <TextField
        label={field.name}
        hint={field.options?.length ? `Choices: ${field.options.join(", ")}` : "Separate tags with commas."}
        defaultValue={[value ?? []].flat().join(", ")}
        onBlur={(event) => onChange(event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean))}
      />
    );
  }
  const input = INPUT_TYPES[field.type] ?? INPUT_TYPES.text;
  return (
    <TextField
      label={field.name}
      {...input}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value === "" ? null : input.numeric ? Number(event.target.value) : event.target.value)}
    />
  );
}
