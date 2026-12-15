import { selectViews } from "../../features/views/viewsSlice";
import { staffIdFor } from "../device";
import { engineCommand } from "./engineCommand";
import { reconcileRows, removeRow, upsertRow } from "../records";
import { VIEWS_TABLE, VIEW_COLUMNS_TABLE, VIEW_FILTERS_TABLE, VIEW_FILTER_VALUES_TABLE, VIEW_PHONE_FIELDS_TABLE, viewToRecord } from "./viewRows";

const recordsById = (state) => {
  const { order } = state.views;
  const staffId = staffIdFor(state.auth.user);
  return new Map(
    selectViews(state)
      .map((view) => [view, (order[view.page] ?? []).indexOf(view.id)])
      .filter(([, position]) => position !== -1)
      .map(([view, position]) => [view.id, JSON.stringify(viewToRecord(view, position, staffId))])
  );
};

const saveRecord = async (engine, { view, columns, filters, phoneFields }) => {
  const viewId = view.id;
  await upsertRow(engine, VIEWS_TABLE, view);
  const existing = (table) => engine.rows(table, { where: { viewId } });
  await reconcileRows(engine, VIEW_COLUMNS_TABLE, await existing(VIEW_COLUMNS_TABLE), columns.map((row) => ({ viewId, ...row })), (row) => row.columnKey);
  const savedFilters = await reconcileRows(engine, VIEW_FILTERS_TABLE, await existing(VIEW_FILTERS_TABLE), filters.map(({ row }) => ({ viewId, ...row })), (row) => row.columnKey);
  const values = filters.flatMap((filter, index) => filter.values.map((value, position) => ({ viewId, filterId: savedFilters[index].id, value, position })));
  await reconcileRows(engine, VIEW_FILTER_VALUES_TABLE, await existing(VIEW_FILTER_VALUES_TABLE), values, (row) => `${row.filterId}:${row.value}`);
  await reconcileRows(engine, VIEW_PHONE_FIELDS_TABLE, await existing(VIEW_PHONE_FIELDS_TABLE), phoneFields.map((row) => ({ viewId, ...row })), (row) => row.columnKey);
};

const saveViews = async (engine, before, after) => {
  if (before.views.saved === after.views.saved && before.views.order === after.views.order) return;
  const previous = recordsById(before);
  const next = recordsById(after);
  for (const [id, record] of next) if (record !== previous.get(id)) await saveRecord(engine, JSON.parse(record));
  for (const id of previous.keys()) if (!next.has(id)) await removeRow(engine, VIEWS_TABLE, id);
};

export const changeViews = engineCommand(saveViews);
