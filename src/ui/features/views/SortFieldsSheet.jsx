import { useState } from "react";
import Button from "../../components/Button";
import Checkbox from "../../components/Checkbox";
import Field from "../../components/Field";
import SegmentedControl from "../../components/SegmentedControl";
import Select from "../../components/Select";
import Sheet from "../../components/Sheet";
import { phoneConfig } from "./rowSummary";

const DIRECTIONS = [
  { value: "asc", label: "Ascending" },
  { value: "desc", label: "Descending" },
];

const MAX_META = 3;

export default function SortFieldsSheet({ listView, onClose }) {
  const { fields, list, view, actions } = listView;
  const config = phoneConfig(listView);
  const [sort, setSort] = useState(view.sort?.[0] ?? { field: list.keyField, dir: "asc" });
  const [figure, setFigure] = useState(config.figure ?? "");
  const [meta, setMeta] = useState(config.meta ?? []);
  const others = fields.filter((field) => field.id !== list.keyField);
  const options = fields.map((field) => ({ value: field.id, label: field.name }));

  const toggleMeta = (id) => setMeta((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id].slice(-MAX_META)));

  return (
    <Sheet label="Sort and fields" onClose={onClose}>
      <h2 className="font-sans text-title-3 text-text">Sort · Fields</h2>
      <Field label="Sort by">
        <Select options={options} value={sort.field} aria-label="Sort by" onChange={(event) => setSort({ ...sort, field: event.target.value })} />
      </Field>
      <SegmentedControl label="Direction" block options={DIRECTIONS} value={sort.dir} onChange={(dir) => setSort({ ...sort, dir })} />
      <Field label="Line 1, right">
        <Select options={options} placeholder="Nothing" value={figure} aria-label="Line 1, right" onChange={(event) => setFigure(event.target.value)} />
      </Field>
      <div className="flex flex-col">
        <span className="mb-1 font-sans text-label-sm text-text-secondary">Line 2 (up to {MAX_META})</span>
        {others.map((field) => (
          <button key={field.id} type="button" onClick={() => toggleMeta(field.id)} className="flex min-h-11 items-center gap-3 border-t text-left font-sans text-body text-text">
            <Checkbox checked={meta.includes(field.id)} />
            {field.name}
          </button>
        ))}
      </div>
      <Button
        variant="primary"
        size="lg"
        block
        onClick={() => {
          actions.update({ sort: [sort], phone: { ...view.phone, figure: figure || undefined, meta } });
          onClose();
        }}
      >
        Done
      </Button>
    </Sheet>
  );
}
