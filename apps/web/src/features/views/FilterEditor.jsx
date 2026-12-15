import { isNumericField } from "./fieldTypes";
import FilterRangeMenu from "./FilterRangeMenu";
import FilterValuesMenu from "./FilterValuesMenu";

export default function FilterEditor({ listView, field, onDone }) {
  const filter = (listView.view.filters ?? []).find((entry) => entry.field === field.id);
  const others = (listView.view.filters ?? []).filter((entry) => entry !== filter);

  const apply = (next) => {
    listView.actions.setFilters(next ? [...others, next] : others);
    onDone();
  };

  if (isNumericField(field)) return <FilterRangeMenu field={field} fieldsById={listView.fieldsById} filter={filter} onApply={apply} />;
  return <FilterValuesMenu field={field} rows={listView.searched} read={listView.read} filter={filter} onApply={apply} />;
}
