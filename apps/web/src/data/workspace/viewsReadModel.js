import { findListPage } from "../../features/views/listPages";
import { viewsLoaded } from "../../features/views/viewsSlice";
import { staffIdFor } from "../device";
import { defineReadModel } from "../readModels";
import { VIEW_TABLES, rowsToView } from "./viewRows";

const builtInDefinition = (row) => findListPage(row.page)?.views.find((view) => view.id === row.id);

export const viewsReadModel = defineReadModel({
  name: "views",
  tables: VIEW_TABLES,
  load: async (engine, state) => {
    const staffId = staffIdFor(state.auth.user);
    const [views, columns, filters, filterValues, phoneFields] = await Promise.all(VIEW_TABLES.map((table) => engine.rows(table, { orderBy: [["position", "asc"]] })));
    const visible = views.filter((row) => !row.staffId || row.staffId === staffId);
    const childrenOf = (rows, viewId) => rows.filter((row) => row.viewId === viewId);
    const saved = Object.fromEntries(
      visible.map((row) => [
        row.id,
        {
          ...builtInDefinition(row),
          ...rowsToView(row, {
            columns: childrenOf(columns, row.id),
            filters: childrenOf(filters, row.id),
            filterValues: childrenOf(filterValues, row.id),
            phoneFields: childrenOf(phoneFields, row.id),
          }),
        },
      ])
    );
    const order = {};
    visible.forEach((row) => (order[row.page] ??= []).push(row.id));
    return { saved, order };
  },
  loaded: viewsLoaded,
});
