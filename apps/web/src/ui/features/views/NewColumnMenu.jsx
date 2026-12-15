import { useMemo, useState } from "react";
import { listShortcuts } from "../../app/shortcuts";
import Menu from "../../components/Menu";
import MenuItem from "../../components/MenuItem";
import MenuLabel from "../../components/MenuLabel";
import MenuSearch from "../../components/MenuSearch";
import MenuSeparator from "../../components/MenuSeparator";
import TypeGlyph from "../../components/TypeGlyph";
import useShortcut from "../../hooks/useShortcut";
import { queryWords } from "../../../lib/search";
import { isEmptyValue } from "../../../lib/totals";
import { FIELD_TYPES, fieldGlyph } from "./fieldTypes";

export default function NewColumnMenu({ listView, onShowField, onNewField }) {
  const [search, setSearch] = useState("");
  const words = queryWords(search);
  const matches = (label) => words.every((word) => label.toLowerCase().includes(word));
  const { columns, rows, read } = listView;

  const hiddenFields = useMemo(
    () =>
      columns
        .filter((column) => column.hidden)
        .map((column) => ({ field: column.fieldDef, count: rows.filter((row) => !isEmptyValue(read(row, column.field))).length })),
    [columns, rows, read]
  );

  useShortcut(listShortcuts.newColumn, () => onNewField("text", search), { inFields: true });

  const existing = hiddenFields.filter(({ field }) => matches(field.name));
  const types = FIELD_TYPES.filter((type) => matches(type.label));

  return (
    <Menu label="Add a column" className="w-[300px]">
      <MenuSearch placeholder="Search fields or types" value={search} onChange={(event) => setSearch(event.target.value)} />
      {existing.length > 0 && (
        <>
          <MenuLabel>Fields this store already has</MenuLabel>
          {existing.map(({ field, count }) => (
            <MenuItem key={field.id} glyph={<TypeGlyph accent={field.type === "formula"}>{fieldGlyph(field)}</TypeGlyph>} count={count} onClick={() => onShowField(field)}>
              <span className="truncate">{field.name}</span>
            </MenuItem>
          ))}
          <MenuSeparator />
        </>
      )}
      <MenuLabel>New field</MenuLabel>
      <div className="grid grid-cols-2 gap-0.5">
        {types.map((type) => (
          <MenuItem key={type.id} glyph={<TypeGlyph accent={type.id === "formula"}>{type.glyph}</TypeGlyph>} onClick={() => onNewField(type.id, search)}>
            {type.label}
          </MenuItem>
        ))}
      </div>
    </Menu>
  );
}
