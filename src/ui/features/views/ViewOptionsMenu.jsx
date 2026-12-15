import { useState } from "react";
import {
  ArrowUturnLeftIcon,
  ArrowsUpDownIcon,
  Bars4Icon,
  CalculatorIcon,
  FunnelIcon,
  Squares2X2Icon,
  TrashIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import Menu from "../../components/Menu";
import MenuHead from "../../components/MenuHead";
import MenuItem from "../../components/MenuItem";
import MenuLabel from "../../components/MenuLabel";
import MenuNameField from "../../components/MenuNameField";
import MenuRow from "../../components/MenuRow";
import MenuSeparator from "../../components/MenuSeparator";
import Switch from "../../components/Switch";
import { totalKind } from "../../../lib/totals";
import ColumnsPanel from "./ColumnsPanel";
import FilterEditor from "./FilterEditor";
import { isNumericField } from "./fieldTypes";
import TotalMenu from "./TotalMenu";
import MenuChoices from "./MenuChoices";
import MenuTick from "./MenuTick";
import ViewGlyph from "./ViewGlyph";
import { AUDIENCES, LAYOUTS, ROW_HEIGHTS, describeFilters, layoutLabel, sortArrow } from "./viewModel";

export default function ViewOptionsMenu({ listView, startPanel = "main", onNewColumn, onClose }) {
  const { view, savedView, fields, fieldsById, columns, actions, isDraft, rows, read } = listView;
  const [panel, setPanel] = useState(startPanel);
  const back = () => setPanel("main");
  const shown = columns.filter((column) => !column.hidden);
  const totals = shown.filter((column) => column.total && column.total !== "none");
  const sort = view.sort?.[0];
  const groupable = fields.filter((field) => !isNumericField(field));
  const fieldOptions = (list) => list.map((field) => ({ value: field.id, label: field.name }));

  if (panel === "columns") return <ColumnsPanel listView={listView} locked={view.locked} onBack={startPanel === "columns" ? undefined : back} onNewColumn={onNewColumn} />;

  if (panel === "layout") {
    return (
      <MenuChoices
        title="Layout"
        value={view.layout}
        onBack={back}
        options={LAYOUTS.map((layout) => ({ value: layout.id, label: layout.label, description: layout.description, glyph: <ViewGlyph layout={layout.id} className="text-text-muted" /> }))}
        onPick={(layout) => actions.update({ layout })}
      >
        {view.layout === "board" && (
          <>
            <MenuSeparator />
            <MenuLabel>Lanes by</MenuLabel>
            {groupable.map((field) => (
              <MenuItem key={field.id} trailing={<MenuTick on={(view.board?.field ?? groupable[0]?.id) === field.id} />} onClick={() => actions.update({ board: { field: field.id } })}>
                {field.name}
              </MenuItem>
            ))}
          </>
        )}
        {view.layout === "chart" && (
          <>
            <MenuSeparator />
            <MenuLabel>Bars of</MenuLabel>
            {fields.filter(isNumericField).map((field) => (
              <MenuItem key={field.id} trailing={<MenuTick on={view.chart?.value === field.id} />} onClick={() => actions.update({ chart: { ...view.chart, value: field.id } })}>
                {field.name}
              </MenuItem>
            ))}
            <MenuLabel>Grouped by</MenuLabel>
            {groupable.map((field) => (
              <MenuItem key={field.id} trailing={<MenuTick on={view.chart?.by === field.id} />} onClick={() => actions.update({ chart: { ...view.chart, by: field.id } })}>
                {field.name}
              </MenuItem>
            ))}
          </>
        )}
      </MenuChoices>
    );
  }

  if (panel === "sort") {
    return (
      <MenuChoices
        title="Sort"
        value={sort?.field}
        onBack={back}
        options={fieldOptions(fields).map((option) => ({ ...option, label: sort?.field === option.value ? `${option.label} ${sortArrow(sort.dir)}` : option.label }))}
        onPick={(field) => actions.toggleSort(field)}
      />
    );
  }

  if (panel === "group") {
    return <MenuChoices title="Group" value={view.group?.field ?? ""} onBack={back} options={[{ value: "", label: "None" }, ...fieldOptions(groupable)]} onPick={(field) => actions.setGroup(field || null)} />;
  }

  if (panel === "rows") return <MenuChoices title="Rows" value={view.rows ?? "compact"} onBack={back} options={ROW_HEIGHTS} onPick={(rowsHeight) => actions.update({ rows: rowsHeight })} />;

  if (panel === "audience") return <MenuChoices title="Shown to" value={view.shared !== false} onBack={back} options={AUDIENCES} onPick={(shared) => actions.update({ shared })} />;

  if (panel === "filter") {
    return (
      <Menu label="Filter" className="w-[310px]">
        <MenuHead onBack={back}>Filter</MenuHead>
        {fields.map((field) => (
          <MenuItem key={field.id} icon={FunnelIcon} value={view.filters?.some((filter) => filter.field === field.id) ? "set" : undefined} chevron onClick={() => setPanel(`filter:${field.id}`)}>
            {field.name}
          </MenuItem>
        ))}
      </Menu>
    );
  }

  if (panel.startsWith("filter:")) return <FilterEditor listView={listView} field={fieldsById[panel.slice(7)]} onDone={back} />;

  if (panel === "totals") {
    return (
      <Menu label="Totals" className="w-[310px]">
        <MenuHead onBack={back}>Totals</MenuHead>
        {shown.map((column) => (
          <MenuItem key={column.field} value={totalKind(column.total).label} chevron onClick={() => setPanel(`total:${column.field}`)}>
            {column.fieldDef.name}
          </MenuItem>
        ))}
      </Menu>
    );
  }

  if (panel.startsWith("total:")) {
    const column = columns.find((entry) => entry.field === panel.slice(6));
    return (
      <TotalMenu
        field={column.fieldDef}
        values={rows.map((row) => read(row, column.field))}
        current={column.total ?? "none"}
        onPick={(total) => {
          actions.patchColumn(column.field, { total });
          setPanel("totals");
        }}
      />
    );
  }

  const canReset = isDraft || savedView.builtIn;
  const reset = () => {
    if (isDraft) actions.discardDraft();
    else actions.resetBuiltIn(savedView);
    onClose();
  };

  return (
    <Menu label={`${view.name} options`} className="w-[310px]">
      <MenuNameField value={view.name} label="View name" glyph={<ViewGlyph layout={view.layout} className="text-text-muted" />} onCommit={(name) => actions.renameView(savedView, name)} />
      <MenuItem glyph={<ViewGlyph layout={view.layout} className="text-text-muted" />} value={layoutLabel(view.layout)} chevron onClick={() => setPanel("layout")}>
        Layout
      </MenuItem>
      <MenuItem icon={Bars4Icon} value={`${shown.length} shown · ${columns.length - shown.length} hidden`} chevron onClick={() => setPanel("columns")}>
        Columns
      </MenuItem>
      <MenuItem icon={FunnelIcon} value={<span className="inline-block max-w-[140px] truncate align-bottom">{describeFilters(view.filters ?? [], fieldsById) || "None"}</span>} chevron onClick={() => setPanel("filter")}>
        Filter
      </MenuItem>
      <MenuItem icon={ArrowsUpDownIcon} value={sort && fieldsById[sort.field] ? `${fieldsById[sort.field].name} ${sortArrow(sort.dir)}` : "None"} chevron onClick={() => setPanel("sort")}>
        Sort
      </MenuItem>
      <MenuItem icon={Squares2X2Icon} value={fieldsById[view.group?.field]?.name ?? "None"} chevron onClick={() => setPanel("group")}>
        Group
      </MenuItem>
      <MenuItem icon={CalculatorIcon} value={totals.length ? `${totals.length} ${totals.length === 1 ? "column" : "columns"}` : "None"} chevron onClick={() => setPanel("totals")}>
        Totals
      </MenuItem>
      <MenuItem icon={Bars4Icon} value={ROW_HEIGHTS.find((option) => option.value === (view.rows ?? "compact"))?.label} chevron onClick={() => setPanel("rows")}>
        Rows
      </MenuItem>
      <MenuItem icon={UserIcon} value={view.shared === false ? "Just me" : "Everyone"} chevron onClick={() => setPanel("audience")}>
        Shown to
      </MenuItem>
      <MenuSeparator />
      <MenuRow label="Lock this view">
        <Switch checked={Boolean(savedView.locked)} onChange={(locked) => actions.saveTarget(savedView, { locked })} label="Lock this view" />
      </MenuRow>
      <MenuItem
        icon={Squares2X2Icon}
        onClick={() => {
          actions.duplicateView(view);
          onClose();
        }}
      >
        Duplicate view
      </MenuItem>
      <MenuItem icon={ArrowUturnLeftIcon} disabled={!canReset} onClick={reset}>
        {isDraft || !savedView.builtIn ? "Reset to saved" : "Reset to built-in"}
      </MenuItem>
      <MenuItem
        icon={TrashIcon}
        tone="danger"
        disabled={savedView.builtIn}
        title={savedView.builtIn ? "Built-in views can be reset but not deleted" : undefined}
        onClick={() => {
          actions.deleteView(savedView);
          onClose();
        }}
      >
        Delete view
      </MenuItem>
    </Menu>
  );
}
