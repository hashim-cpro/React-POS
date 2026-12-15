import { useEffect, useMemo, useState } from "react";
import Dialog from "../../components/Dialog";
import Field from "../../components/Field";
import SegmentedControl from "../../components/SegmentedControl";
import Select from "../../components/Select";
import TextField from "../../components/TextField";
import { TOTAL_KINDS } from "../../../lib/totals";
import { toStoredFormula } from "./fields";
import FormulaEditor from "./FormulaEditor";
import { FIELD_TYPES, FORMULA_FORMATS, LINK_TARGETS, isNumericField } from "./fieldTypes";
import { checkFormula, compileDraftFormula } from "./formulaCheck";

const ADD_TO = (label) => [
  { value: "view", label: "This view" },
  { value: "all", label: `Every ${label} view` },
];

const optionList = (text) => [...new Set(text.split(",").map((entry) => entry.trim()).filter(Boolean))];

export default function NewFieldDialog({ listView, type, initialName = "", onPreview, onCreate, onClose }) {
  const { fields, fieldsById, rows, read, list } = listView;
  const typeLabel = FIELD_TYPES.find((entry) => entry.id === type)?.label ?? "Text";
  const [name, setName] = useState(initialName);
  const [tokens, setTokens] = useState([]);
  const [draft, setDraft] = useState("");
  const [format, setFormat] = useState("money");
  const [total, setTotal] = useState(type === "formula" ? "average" : "none");
  const [addTo, setAddTo] = useState("view");
  const [options, setOptions] = useState("");
  const [target, setTarget] = useState(LINK_TARGETS[0].value);

  const compiled = useMemo(() => (type === "formula" ? compileDraftFormula(tokens, draft, fields, fieldsById) : null), [type, tokens, draft, fields, fieldsById]);
  const check = useMemo(() => (compiled && (tokens.length || draft) ? checkFormula(compiled, rows, read, list.noun, fieldsById) : null), [compiled, tokens, draft, rows, read, list.noun, fieldsById]);
  const numeric = isNumericField({ type });
  const displayName = name.trim() || `New ${typeLabel.toLowerCase()}`;

  useEffect(() => {
    onPreview({ name: displayName, type, format, total, compiled });
  }, [displayName, type, format, total, compiled, onPreview]);

  useEffect(() => () => onPreview(null), [onPreview]);

  const submit = () => {
    if (type === "formula" && compiled?.error) return;
    const formula = type === "formula" ? toStoredFormula(compiled.tokens) : undefined;
    onCreate(
      {
        name: displayName,
        type,
        ...(formula && { formula, format }),
        ...((type === "select" || type === "tags") && { options: optionList(options) }),
        ...(type === "link" && { target }),
        total,
      },
      addTo === "all"
    );
  };

  return (
    <Dialog title={`New ${typeLabel.toLowerCase()} column`} size="md" onClose={onClose} onSubmit={submit} submitLabel="Add column">
      <TextField label="Name" value={name} placeholder={displayName} required onChange={(event) => setName(event.target.value)} />
      {type === "formula" && (
        <Field label={<span className="flex w-full items-center">Formula<span className="ml-auto font-sans text-caption font-normal text-text-muted">type a field name, or + − × ÷ ( )</span></span>}>
          <FormulaEditor
            fields={fields}
            fieldsById={fieldsById}
            tokens={tokens}
            draft={draft}
            check={check}
            onChange={(nextTokens, nextDraft) => {
              setTokens(nextTokens);
              setDraft(nextDraft);
            }}
          />
        </Field>
      )}
      {(type === "select" || type === "tags") && (
        <TextField label="Choices" hint="Separate them with commas." placeholder="Fresh, Frozen, Dry" value={options} onChange={(event) => setOptions(event.target.value)} />
      )}
      {type === "link" && <TextField as={Select} label="Links to" options={LINK_TARGETS} value={target} onChange={(event) => setTarget(event.target.value)} />}
      <div className="grid grid-cols-2 gap-3">
        {type === "formula" && <TextField as={Select} label="Show as" options={FORMULA_FORMATS} value={format} onChange={(event) => setFormat(event.target.value)} />}
        <TextField
          as={Select}
          label="Total row"
          options={TOTAL_KINDS.filter((kind) => numeric || !kind.numeric).map((kind) => ({ value: kind.id, label: kind.label }))}
          value={total}
          onChange={(event) => setTotal(event.target.value)}
        />
      </div>
      <Field label="Add to">
        <SegmentedControl label="Add to" block options={ADD_TO(list.label)} value={addTo} onChange={setAddTo} />
      </Field>
      <p className="font-sans text-caption text-text-muted">The field belongs to the store, so any view can show it later from + or Columns.</p>
    </Dialog>
  );
}
