import { forwardRef, useMemo } from "react";
import DataTable from "../../components/DataTable";
import { computeTotal, totalKind } from "../../../lib/totals";
import { formatFieldValue, formatFilterKey } from "./fields";
import FieldCell from "./FieldCell";
import { isNumericField } from "./fieldTypes";
import { previewValue } from "./formulaCheck";
import { formatTotal } from "./viewModel";

const PREVIEW_ID = "__preview";

const totalText = (kind, field, value) => {
  const text = formatTotal(kind, field, value);
  return text === "—" ? "" : `${text}${totalKind(kind).suffix ?? ""}`;
};

const countText = (count, noun) => `${count.toLocaleString("en-US")} ${count === 1 ? noun.one : noun.many}`;

const TableLayout = forwardRef(function TableLayout({ listView, cells, preview, menuColumn, addOpen, onHeaderClick, onAddColumn, groupMeta, ...tableProps }, ref) {
  const { shownColumns, rows, read, groups, groupField, list, view, context, actions, totals } = listView;
  const locked = Boolean(view.locked);
  const sortEntry = view.sort?.[0];

  const columns = useMemo(() => {
    const built = shownColumns.map((column) => {
      const field = column.fieldDef;
      const custom = cells?.[field.id];
      return {
        id: field.id,
        header: field.name,
        width: column.width,
        pinned: column.pinned,
        wrap: column.wrap,
        numeric: isNumericField(field),
        isKey: field.id === list.keyField,
        sortDir: sortEntry?.field === field.id ? sortEntry.dir : undefined,
        open: menuColumn === field.id,
        column,
        render: (row) => (custom ? custom(row, read(row, field.id)) : <FieldCell field={field} value={read(row, field.id)} row={row} context={context} />),
      };
    });
    if (!preview) return built;
    const field = { id: PREVIEW_ID, name: preview.name, type: preview.type, format: preview.format };
    const previewColumn = {
      id: PREVIEW_ID,
      header: preview.name,
      width: 120,
      numeric: isNumericField(field),
      fresh: true,
      render: (row) => (preview.compiled ? formatFieldValue(field, previewValue(preview.compiled, row, read)) : ""),
    };
    const index = Math.min(Math.max(preview.atIndex ?? built.length, 1), built.length);
    return [...built.slice(0, index), previewColumn, ...built.slice(index)];
  }, [shownColumns, cells, list.keyField, sortEntry, menuColumn, read, context, preview]);

  const footerCells = useMemo(() => {
    const entries = shownColumns.filter((column) => totals[column.field] !== undefined).map((column) => [column.field, totalText(column.total, column.fieldDef, totals[column.field])]);
    if (preview?.compiled && preview.total !== "none") {
      const field = { type: preview.type, format: preview.format };
      entries.push([PREVIEW_ID, totalText(preview.total, field, computeTotal(preview.total, rows.map((row) => previewValue(preview.compiled, row, read))))]);
    }
    return Object.fromEntries(entries);
  }, [shownColumns, totals, preview, rows, read]);

  const tableGroups = useMemo(
    () =>
      groups?.map((group) => ({
        key: group.key,
        label: formatFilterKey(groupField, group.key),
        meta: groupMeta?.(group.rows) ?? countText(group.rows.length, list.noun),
        cells: [],
        rows: group.rows,
      })),
    [groups, groupField, groupMeta, list.noun]
  );

  return (
    <DataTable
      ref={ref}
      fill
      columns={columns}
      rows={rows}
      groups={tableGroups}
      density={view.rows ?? "compact"}
      footer={{ label: countText(rows.length, list.noun), cells: footerCells }}
      onHeaderClick={(column, element) => column.id !== PREVIEW_ID && onHeaderClick(column.column, element)}
      onColumnResize={locked ? undefined : (column, width) => actions.patchColumn(column.id, { width })}
      onColumnMove={locked ? undefined : (column, index) => actions.moveColumn(column.id, index)}
      onAddColumn={locked ? undefined : onAddColumn}
      addOpen={addOpen}
      label={`${view.name}, ${countText(rows.length, list.noun)}`}
      {...tableProps}
    />
  );
});

export default TableLayout;
