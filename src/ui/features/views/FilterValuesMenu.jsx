import { useMemo, useState } from "react";
import Checkbox from "../../components/Checkbox";
import Kbd from "../../components/Kbd";
import Menu from "../../components/Menu";
import MenuItem from "../../components/MenuItem";
import MenuSearch from "../../components/MenuSearch";
import MenuSeparator from "../../components/MenuSeparator";
import TextButton from "../../components/TextButton";
import { countValues } from "../../../lib/rowFilters";
import { queryWords } from "../../../lib/search";
import { bucketValue, formatFilterKey } from "./fields";

export default function FilterValuesMenu({ field, rows, read, filter, onApply }) {
  const [ticked, setTicked] = useState(() => new Set(filter?.op === "in" ? [filter.value].flat() : []));
  const [search, setSearch] = useState("");
  const [cursor, setCursor] = useState(null);

  const options = useMemo(() => {
    const counts = countValues(rows, (row) => bucketValue(field, read(row, field.id)));
    const words = queryWords(search);
    return [...counts.entries()]
      .map(([key, count]) => ({ key, count, label: formatFilterKey(field, key) }))
      .filter((option) => words.every((word) => option.label.toLowerCase().includes(word)))
      .sort((a, b) => (a.key === "" ? 1 : b.key === "" ? -1 : a.label.localeCompare(b.label, undefined, { numeric: true })));
  }, [rows, field, read, search]);

  const toggle = (key) =>
    setTicked((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const apply = (keys) => onApply(keys.length ? { field: field.id, op: "in", value: keys } : null);
  const only = options.find((option) => option.key === cursor) ?? options[0];

  return (
    <Menu
      label={`Filter by ${field.name}`}
      className="w-[290px]"
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        apply([...ticked]);
      }}
    >
      <MenuSearch placeholder={`Find a ${field.name.toLowerCase()}`} value={search} onChange={(event) => setSearch(event.target.value)} />
      <div className="max-h-[280px] overflow-y-auto">
        {options.map((option) => (
          <MenuItem
            key={option.key}
            role="menuitemcheckbox"
            aria-checked={ticked.has(option.key)}
            count={option.count}
            onFocus={() => setCursor(option.key)}
            onClick={() => toggle(option.key)}
            glyph={<Checkbox checked={ticked.has(option.key)} />}
          >
            <span className="truncate">{option.label}</span>
          </MenuItem>
        ))}
        {!options.length && <p className="px-2.5 py-2 font-sans text-body-sm text-text-muted">Nothing matches “{search}”.</p>}
      </div>
      <MenuSeparator />
      <div className="flex items-center gap-2 px-1 pb-0.5 pt-2">
        <span className="flex items-center gap-1.5 font-sans text-caption text-text-muted touch:hidden">
          <Kbd>Space</Kbd> tick · <Kbd>↵</Kbd> apply
        </span>
        {only && (
          <TextButton className="ml-auto h-[26px] max-w-[150px]" onClick={() => apply([only.key])}>
            <span className="truncate">Only {only.label}</span>
          </TextButton>
        )}
      </div>
    </Menu>
  );
}
