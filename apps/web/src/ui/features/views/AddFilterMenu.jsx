import { useState } from "react";
import Menu from "../../components/Menu";
import MenuItem from "../../components/MenuItem";
import MenuSearch from "../../components/MenuSearch";
import TypeGlyph from "../../components/TypeGlyph";
import { queryWords } from "../../../lib/search";
import { fieldGlyph } from "./fieldTypes";

export default function AddFilterMenu({ fields, onPick }) {
  const [search, setSearch] = useState("");
  const words = queryWords(search);
  const matches = fields.filter((field) => words.every((word) => field.name.toLowerCase().includes(word)));
  return (
    <Menu
      label="Add a filter"
      className="max-h-[420px] w-[260px] overflow-y-auto"
      onKeyDown={(event) => {
        if (event.key !== "Enter" || !matches.length || event.target.tagName !== "INPUT") return;
        event.preventDefault();
        onPick(matches[0]);
      }}
    >
      <MenuSearch placeholder="Filter by…" value={search} onChange={(event) => setSearch(event.target.value)} />
      {matches.map((field, index) => (
        <MenuItem key={field.id} active={index === 0 && words.length > 0} glyph={<TypeGlyph accent={field.type === "formula"}>{fieldGlyph(field)}</TypeGlyph>} onClick={() => onPick(field)}>
          {field.name}
        </MenuItem>
      ))}
    </Menu>
  );
}
