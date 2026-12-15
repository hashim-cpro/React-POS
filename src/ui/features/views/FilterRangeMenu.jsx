import { useState } from "react";
import { appConfig } from "../../../lib/appConfig";
import Button from "../../components/Button";
import Menu from "../../components/Menu";
import MenuHead from "../../components/MenuHead";
import TextField from "../../components/TextField";
import { describeFilterValue } from "./viewModel";

export default function FilterRangeMenu({ field, fieldsById, filter, onApply }) {
  const range = filter?.op === "between" ? filter.value : {};
  const [min, setMin] = useState(range.min ?? "");
  const [max, setMax] = useState(range.max ?? "");
  const money = field.type === "money";
  const fixed = filter && filter.op !== "between";

  const apply = (event) => {
    event.preventDefault();
    onApply(min === "" && max === "" ? null : { field: field.id, op: "between", value: { min, max } });
  };

  return (
    <Menu label={`Filter by ${field.name}`} className="w-[268px]">
      <MenuHead>{field.name}</MenuHead>
      {fixed && <p className="px-2.5 pb-2 font-sans text-body-sm text-text-muted">This view shows {field.name.toLowerCase()} {describeFilterValue(filter, field, fieldsById)}. Set a range to replace it.</p>}
      <form onSubmit={apply} className="grid grid-cols-2 gap-2 p-1.5">
        <TextField label="From" type="number" size="sm" numeric prefix={money ? appConfig.currencySymbol : undefined} value={min} data-autofocus="" onChange={(event) => setMin(event.target.value)} />
        <TextField label="To" type="number" size="sm" numeric prefix={money ? appConfig.currencySymbol : undefined} value={max} onChange={(event) => setMax(event.target.value)} />
        <Button type="submit" variant="primary" size="sm" block className="col-span-2 mt-1" shortcut="Enter">
          Apply
        </Button>
      </form>
    </Menu>
  );
}
