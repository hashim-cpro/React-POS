import { useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import { changeFields } from "../../data/workspace/fieldCommands";
import { changeViews } from "../../data/workspace/viewCommands";
import useToast from "../../hooks/useToast";
import { downloadSheet } from "../../lib/spreadsheet";
import { createValueReader, formatFieldValue, resolveFields } from "./fields";
import { fieldCreated, fieldDeleted, fieldRenamed, fieldRestored, selectCustomFields, selectFieldNames } from "./fieldsSlice";
import { isNumericField } from "./fieldTypes";
import useListRows from "./useListRows";
import useViewState from "./useViewState";
import { newView, stripMeta, viewColumns } from "./viewModel";
import { draftCleared, viewRemoved, viewSaved, viewsReordered } from "./viewsSlice";

const undo = (onClick) => [{ label: "Undo", shortcut: shortcuts.undo, onClick }];

const plainColumns = (columns) =>
  columns.map((column) => {
    const copy = { ...column };
    delete copy.fieldDef;
    return copy;
  });

export default function useListView(list, rows, context) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const customFields = useSelector(selectCustomFields);
  const names = useSelector(selectFieldNames);
  const state = useViewState(list);
  const { view, views, savedView, update, saveView } = state;

  const fields = useMemo(() => resolveFields(list, customFields, names), [list, customFields, names]);
  const read = useMemo(() => createValueReader(fields, context), [fields, context]);
  const columns = useMemo(() => viewColumns(view, fields, list.keyField), [view, fields, list.keyField]);
  const shownColumns = useMemo(() => columns.filter((column) => !column.hidden), [columns]);
  const countedViews = useMemo(() => views.map((candidate) => (candidate.id === view.id ? view : candidate)), [views, view]);
  const derived = useListRows({ rows, fields, read, view, views: countedViews, query: state.query, columns: shownColumns });

  const setColumns = useCallback((next) => update({ columns: plainColumns(next) }), [update]);

  const patchColumn = useCallback(
    (fieldId, patch) => setColumns(columns.map((column) => (column.field === fieldId ? { ...column, ...patch } : column))),
    [columns, setColumns]
  );

  const moveColumn = useCallback(
    (fieldId, targetIndex) => {
      const moving = columns.find((column) => column.field === fieldId);
      const rest = columns.filter((column) => column.field !== fieldId);
      const shownBefore = rest.filter((column) => !column.hidden);
      const anchor = shownBefore[targetIndex];
      const index = anchor ? rest.indexOf(anchor) : rest.length;
      setColumns([...rest.slice(0, index), { ...moving, hidden: false }, ...rest.slice(index)]);
    },
    [columns, setColumns]
  );

  const showColumn = useCallback(
    (fieldId, atIndex) => (atIndex === undefined ? patchColumn(fieldId, { hidden: false }) : moveColumn(fieldId, atIndex)),
    [patchColumn, moveColumn]
  );

  const actions = useMemo(
    () => ({
      update,
      setQuery: state.setQuery,
      selectView: state.selectView,
      commitDraft: state.commitDraft,
      discardDraft: state.discardDraft,
      setColumns,
      patchColumn,
      moveColumn,
      showColumn,
      hideColumn: (fieldId) => patchColumn(fieldId, { hidden: true }),
      showAllColumns: () => setColumns(columns.map((column) => ({ ...column, hidden: false }))),
      cycleView: (step) => {
        const index = views.findIndex((candidate) => candidate.id === view.id);
        state.selectView(views[(index + step + views.length) % views.length].id);
      },
      setFilters: (filters) => update({ filters }),
      upsertFilter: (filter) => update({ filters: [...(view.filters ?? []).filter((entry) => entry.field !== filter.field), filter] }),
      removeFilter: (filter) => update({ filters: (view.filters ?? []).filter((entry) => entry !== filter) }),
      clearFilters: () => {
        const previous = view.filters ?? [];
        if (!previous.length) return;
        update({ filters: [] });
        showToast({ message: `Cleared ${previous.length} ${previous.length === 1 ? "filter" : "filters"}`, actions: undo(() => update({ filters: previous })) });
      },
      sortBy: (field, dir) => update({ sort: [{ field, dir }] }),
      toggleSort: (field) => {
        const current = view.sort?.[0];
        update({ sort: [{ field, dir: current?.field === field && current.dir === "asc" ? "desc" : "asc" }] });
      },
      setGroup: (field) => update({ group: field ? { field } : null }),
      createView: ({ name, layout, startFrom, shared }) => {
        const created = newView(list, { name, layout, shared, base: startFrom === "copy" ? view : undefined });
        dispatch(changeViews(viewSaved(created)));
        state.selectView(created.id);
      },
      duplicateView: (source) => {
        const copy = newView(list, { name: `${source.name} copy`, layout: source.layout, shared: source.shared, base: source });
        dispatch(changeViews(viewSaved({ ...copy, locked: false })));
        state.selectView(copy.id);
      },
      renameView: (target, name) => saveView(target, { name }),
      saveTarget: saveView,
      deleteView: (target) => {
        if (target.builtIn) return;
        dispatch(changeViews(viewRemoved({ id: target.id, page: list.page })));
        if (target.id === view.id) state.selectView(views.find((candidate) => candidate.id !== target.id).id);
        showToast({ message: `Deleted view “${target.name}”`, actions: undo(() => dispatch(changeViews(viewSaved(stripMeta(target))))) });
      },
      resetBuiltIn: (target) => {
        dispatch(changeViews(viewRemoved({ id: target.id, page: list.page })));
        dispatch(changeViews(viewsReordered({ page: list.page, ids: views.map((candidate) => candidate.id) })));
        showToast({ message: `Reset “${target.name}” to its built-in settings`, actions: undo(() => dispatch(changeViews(viewSaved(stripMeta(target))))) });
      },
      reorderViews: (ids) => dispatch(changeViews(viewsReordered({ page: list.page, ids }))),
      saveDraftAsNew: (name) => {
        const created = newView(list, { name, layout: view.layout, shared: view.shared, base: view });
        dispatch(changeViews(viewSaved({ ...created, locked: false })));
        dispatch(draftCleared(savedView.id));
        state.selectView(created.id);
      },
      renameField: (fieldId, name) => dispatch(changeFields(fieldRenamed({ id: fieldId, name }))),
      createField: (definition, { everyView, atIndex }) => {
        const { payload } = dispatch(changeFields(fieldCreated({ ...definition, page: list.page })));
        const column = { field: payload.id, total: definition.total };
        const insert = (target) => {
          const targetColumns = plainColumns(viewColumns(target, [...fields, payload], list.keyField)).filter((entry) => entry.field !== payload.id);
          const shown = targetColumns.filter((entry) => !entry.hidden);
          const anchor = target.id === view.id && atIndex !== undefined ? shown[atIndex] : undefined;
          const index = anchor ? targetColumns.indexOf(anchor) : shown.length ? targetColumns.indexOf(shown.at(-1)) + 1 : targetColumns.length;
          return [...targetColumns.slice(0, index), column, ...targetColumns.slice(index)];
        };
        if (everyView) views.filter((target) => target.id !== view.id).forEach((target) => saveView(target, { columns: insert(target) }));
        update({ columns: insert(view) });
        return payload;
      },
      deleteField: (field) => {
        dispatch(changeFields(fieldDeleted(field.id)));
        showToast({ message: `Deleted the “${field.name}” field from every view`, actions: undo(() => dispatch(changeFields(fieldRestored(field.id)))) });
      },
      exportRows: (rowsToExport = derived.filtered) => {
        const visible = columns.filter((column) => !column.hidden).map((column) => column.fieldDef);
        const sheetRows = rowsToExport.map((row) =>
          Object.fromEntries(visible.map((field) => [field.name, isNumericField(field) ? read(row, field.id) : formatFieldValue(field, read(row, field.id))]))
        );
        downloadSheet(sheetRows.length ? sheetRows : [Object.fromEntries(visible.map((field) => [field.name, ""]))], {
          sheet: list.label,
          file: `${list.page}_${view.name.toLowerCase().replace(/\s+/g, "_")}.xlsx`,
        });
      },
    }),
    [update, state, setColumns, patchColumn, moveColumn, showColumn, columns, views, view, savedView, showToast, dispatch, list, saveView, fields, derived.filtered, read]
  );

  return {
    list,
    fields,
    read,
    views,
    view,
    savedView,
    isDraft: state.isDraft,
    query: state.query,
    columns,
    shownColumns,
    context,
    ...derived,
    rows: derived.filtered,
    totalRows: rows.length,
    actions,
  };
}
