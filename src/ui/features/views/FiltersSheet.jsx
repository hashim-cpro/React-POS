import { useMemo, useState } from "react";
import Button from "../../components/Button";
import Checkbox from "../../components/Checkbox";
import Sheet from "../../components/Sheet";
import TextButton from "../../components/TextButton";
import TextField from "../../components/TextField";
import { countValues, filterRows } from "../../../lib/rowFilters";
import { bucketValue, formatFilterKey } from "./fields";
import { isNumericField } from "./fieldTypes";

const tickedKeys = (filters, fieldId) => [filters.find((filter) => filter.field === fieldId && filter.op === "in")?.value ?? []].flat();

export default function FiltersSheet({ listView, onClose }) {
  const { list, fieldsById, searched, read, filterValue, view, actions } = listView;
  const [draft, setDraft] = useState(view.filters ?? []);
  const fields = (list.filterChips ?? []).map((id) => fieldsById[id]).filter(Boolean);
  const matching = useMemo(() => filterRows(searched, draft, filterValue).length, [searched, draft, filterValue]);

  const replace = (fieldId, filter) => setDraft((current) => [...current.filter((entry) => entry.field !== fieldId), ...(filter ? [filter] : [])]);

  const toggle = (field, key) => {
    const keys = tickedKeys(draft, field.id);
    const next = keys.includes(key) ? keys.filter((entry) => entry !== key) : [...keys, key];
    replace(field.id, next.length ? { field: field.id, op: "in", value: next } : null);
  };

  const setBound = (field, bound, value) => {
    const current = draft.find((filter) => filter.field === field.id && filter.op === "between")?.value ?? {};
    const range = { ...current, [bound]: value };
    replace(field.id, range.min || range.max ? { field: field.id, op: "between", value: range } : null);
  };

  return (
    <Sheet label="Filters" onClose={onClose}>
      <div className="flex items-center">
        <h2 className="flex-1 font-sans text-title-3 text-text">Filters</h2>
        <TextButton className="h-7" onClick={() => setDraft([])}>
          Clear all
        </TextButton>
      </div>
      {fields.map((field) =>
        isNumericField(field) ? (
          <div key={field.id} className="grid grid-cols-2 gap-2">
            <TextField label={`${field.name} from`} type="number" numeric value={draft.find((filter) => filter.field === field.id)?.value?.min ?? ""} onChange={(event) => setBound(field, "min", event.target.value)} />
            <TextField label="to" type="number" numeric value={draft.find((filter) => filter.field === field.id)?.value?.max ?? ""} onChange={(event) => setBound(field, "max", event.target.value)} />
          </div>
        ) : (
          <div key={field.id} className="flex flex-col">
            <span className="mb-1 font-sans text-label-sm text-text-secondary">{field.name}</span>
            {[...countValues(searched, (row) => bucketValue(field, read(row, field.id))).entries()].map(([key, count]) => (
              <button
                key={key}
                type="button"
                onClick={() => toggle(field, key)}
                className="flex min-h-11 items-center gap-3 border-t text-left font-sans text-body text-text"
              >
                <Checkbox checked={tickedKeys(draft, field.id).includes(key)} />
                <span className="flex-1 truncate">{formatFilterKey(field, key)}</span>
                <span className="font-sans text-caption text-text-muted">{count}</span>
              </button>
            ))}
          </div>
        )
      )}
      <Button
        variant="primary"
        size="lg"
        block
        onClick={() => {
          actions.setFilters(draft);
          onClose();
        }}
      >
        Show {matching} {matching === 1 ? list.noun.one : list.noun.many}
      </Button>
    </Sheet>
  );
}
