import { useState } from "react";
import { ArrowsUpDownIcon, Bars4Icon, CalculatorIcon, EyeSlashIcon, FunnelIcon, PlusIcon, Squares2X2Icon, TrashIcon } from "@heroicons/react/24/outline";
import { listShortcuts } from "../../app/shortcuts";
import Menu from "../../components/Menu";
import MenuItem from "../../components/MenuItem";
import MenuNameField from "../../components/MenuNameField";
import MenuRow from "../../components/MenuRow";
import MenuSeparator from "../../components/MenuSeparator";
import Popup from "../../components/Popup";
import Switch from "../../components/Switch";
import useShortcut from "../../hooks/useShortcut";
import { totalKind } from "../../../lib/totals";
import TotalMenu from "./TotalMenu";
import ViewGlyph from "./ViewGlyph";

export default function ColumnMenu({ listView, column, locked, onFilter, onInsert, onClose }) {
  const { actions, read, rows, view } = listView;
  const field = column.fieldDef;
  const isKey = field.id === listView.list.keyField;
  const [totalsAnchor, setTotalsAnchor] = useState(null);
  const grouped = view.group?.field === field.id;

  const run = (action) => () => {
    action();
    onClose();
  };

  const hide = run(() => actions.hideColumn(field.id));
  useShortcut(listShortcuts.hideColumn, () => !isKey && !locked && hide(), { inFields: true });

  return (
    <Menu label={`${field.name} column`} className="w-[268px]">
      <MenuNameField value={field.name} label="Column name" onCommit={(name) => actions.renameField(field.id, name)} />
      <MenuItem icon={ArrowsUpDownIcon} onClick={run(() => actions.sortBy(field.id, "asc"))}>
        Sort ascending
      </MenuItem>
      <MenuItem icon={ArrowsUpDownIcon} onClick={run(() => actions.sortBy(field.id, "desc"))}>
        Sort descending
      </MenuItem>
      <MenuItem icon={FunnelIcon} onClick={() => onFilter(field)}>
        Filter by {field.name}
      </MenuItem>
      <MenuItem icon={Squares2X2Icon} active={grouped} onClick={run(() => actions.setGroup(grouped ? null : field.id))}>
        {grouped ? "Stop grouping" : `Group by ${field.name}`}
      </MenuItem>
      <MenuItem
        icon={CalculatorIcon}
        value={totalKind(column.total).label}
        chevron
        aria-haspopup="menu"
        aria-expanded={Boolean(totalsAnchor)}
        active={Boolean(totalsAnchor)}
        onClick={(event) => setTotalsAnchor(event.currentTarget)}
        onKeyDown={(event) => event.key === "ArrowRight" && setTotalsAnchor(event.currentTarget)}
      >
        Total row
      </MenuItem>
      {totalsAnchor && (
        <Popup anchor={totalsAnchor} placement="right" onClose={() => setTotalsAnchor(null)}>
          <TotalMenu
            field={field}
            values={rows.map((row) => read(row, field.id))}
            current={column.total ?? "none"}
            onPick={(total) => {
              actions.patchColumn(field.id, { total });
              onClose();
            }}
          />
        </Popup>
      )}
      <MenuSeparator />
      <MenuItem glyph={<ViewGlyph layout="table" className="text-text-muted" />} disabled={isKey || locked} active={column.pinned && !isKey} onClick={run(() => actions.patchColumn(field.id, { pinned: !column.pinned }))}>
        {column.pinned && !isKey ? "Unpin" : "Pin to the left"}
      </MenuItem>
      <div className="flex items-center">
        <MenuItem icon={PlusIcon} disabled={locked} className="flex-1" onClick={() => onInsert("left")}>
          Insert column
        </MenuItem>
        <span className="ml-auto flex shrink-0 items-center gap-0.5 pr-1 font-sans text-body-sm text-text-muted">
          <button type="button" data-menu-item="" disabled={locked} onClick={() => onInsert("left")} className="rounded-sm px-1.5 py-1 hover:bg-accent-ghost hover:text-text focus-visible:bg-accent-soft focus-visible:outline-none">
            left
          </button>
          ·
          <button type="button" data-menu-item="" disabled={locked} onClick={() => onInsert("right")} className="rounded-sm px-1.5 py-1 hover:bg-accent-ghost hover:text-text focus-visible:bg-accent-soft focus-visible:outline-none">
            right
          </button>
        </span>
      </div>
      <MenuRow
        className="min-h-[34px]"
        label={
          <span className="inline-flex items-center gap-2.5">
            <Bars4Icon className="h-4 w-4 text-text-muted" aria-hidden="true" />
            Wrap text
          </span>
        }
      >
        <Switch checked={Boolean(column.wrap)} onChange={(wrap) => actions.patchColumn(field.id, { wrap })} label="Wrap text" />
      </MenuRow>
      <MenuSeparator />
      <MenuItem icon={EyeSlashIcon} shortcut={listShortcuts.hideColumn} disabled={isKey || locked} onClick={hide}>
        Hide in this view
      </MenuItem>
      {field.custom && (
        <MenuItem icon={TrashIcon} tone="danger" onClick={run(() => actions.deleteField(field))}>
          Delete field
        </MenuItem>
      )}
    </Menu>
  );
}
