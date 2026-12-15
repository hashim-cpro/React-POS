import { useRef, useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import { listShortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import Menu from "../../components/Menu";
import MenuHead from "../../components/MenuHead";
import MenuItem from "../../components/MenuItem";
import MenuLabel from "../../components/MenuLabel";
import MenuSearch from "../../components/MenuSearch";
import MenuSeparator from "../../components/MenuSeparator";
import usePointerDrag from "../../hooks/usePointerDrag";
import useShortcut from "../../hooks/useShortcut";
import { queryWords } from "../../../lib/search";
import ColumnGrip from "./ColumnGrip";
import ColumnRow from "./ColumnRow";

export default function ColumnsPanel({ listView, locked, onBack, onNewColumn }) {
  const { columns, actions, list } = listView;
  const [search, setSearch] = useState("");
  const [dropIndex, setDropIndex] = useState(null);
  const listRef = useRef(null);
  const words = queryWords(search);
  const matches = (column) => words.every((word) => column.fieldDef.name.toLowerCase().includes(word));
  const pinned = columns.filter((column) => column.pinned && !column.hidden);
  const shown = columns.filter((column) => !column.pinned && !column.hidden);
  const hidden = columns.filter((column) => column.hidden);

  useShortcut(listShortcuts.newColumn, onNewColumn, { inFields: true });

  const toggle = (column) => (column.hidden ? actions.showColumn(column.field) : actions.hideColumn(column.field));

  const moveBy = (column) => (event, step) => {
    event.preventDefault();
    const index = shown.indexOf(column);
    if (index === -1) return;
    const target = Math.min(Math.max(0, index + step), shown.length - 1);
    actions.moveColumn(column.field, pinned.length + target);
    requestAnimationFrame(() => listRef.current?.querySelector(`[data-field="${CSS.escape(column.field)}"]`)?.focus());
  };

  const drag = usePointerDrag({
    axis: "y",
    onMove: (column, event) => {
      const rows = [...listRef.current.querySelectorAll("[data-shown] [data-field]")].filter((row) => row.dataset.field !== column.field);
      const before = rows.findIndex((row) => {
        const rect = row.getBoundingClientRect();
        return event.clientY < rect.top + rect.height / 2;
      });
      setDropIndex(before === -1 ? rows.length : before);
    },
    onEnd: (column) => {
      if (dropIndex !== null) actions.moveColumn(column.field, pinned.length + dropIndex);
      setDropIndex(null);
    },
  });

  const section = (title, entries, extra) =>
    entries.filter(matches).length > 0 && (
      <>
        <MenuLabel>{title}</MenuLabel>
        <div {...extra}>
          {entries.filter(matches).map((column, index) => (
            <div key={column.field} className="relative">
              {extra?.["data-shown"] !== undefined && dropIndex === index && <span className="absolute inset-x-2 -top-px h-0.5 bg-accent" aria-hidden="true" />}
              {column.field === list.keyField ? (
                <MenuItem glyph={<ColumnGrip visible={false} />} count="always" aria-disabled="true">
                  {column.fieldDef.name}
                </MenuItem>
              ) : (
                <ColumnRow
                  column={column}
                  locked={locked}
                  dragging={drag.dragging?.field === column.field}
                  onToggle={() => !drag.consumeClick() && toggle(column)}
                  onMove={moveBy(column)}
                  onGrab={extra?.["data-shown"] !== undefined && !locked ? (event) => drag.onPointerDown(event, column) : undefined}
                />
              )}
            </div>
          ))}
          {extra?.["data-shown"] !== undefined && dropIndex === entries.length && <span className="mx-2 block h-0.5 bg-accent" aria-hidden="true" />}
        </div>
      </>
    );

  return (
    <Menu ref={listRef} label="Columns" className="max-h-[min(640px,80dvh)] w-[300px] overflow-y-auto">
      <MenuHead
        onBack={onBack}
        action={
          <Button variant="ghost" size="sm" disabled={locked} onClick={actions.showAllColumns}>
            Show all
          </Button>
        }
      >
        Columns
      </MenuHead>
      <MenuSearch placeholder="Find a column" value={search} onChange={(event) => setSearch(event.target.value)} />
      {section("Pinned · stay put when the table scrolls sideways", pinned)}
      {section("Shown · drag to reorder", shown, { "data-shown": "" })}
      {section("Hidden in this view", hidden)}
      <MenuSeparator />
      <MenuItem icon={PlusIcon} shortcut={listShortcuts.newColumn} disabled={locked} onClick={onNewColumn}>
        New column
      </MenuItem>
    </Menu>
  );
}
