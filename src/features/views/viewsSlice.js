import { createSelector, createSlice } from "@reduxjs/toolkit";
import { userPrefsLoaded } from "../../store/remoteActions";
import { listPages } from "./listPages";

const initialState = { saved: {}, order: {}, drafts: {}, active: {} };

const removeFromOrder = (state, page, id) => {
  state.order[page] = (state.order[page] ?? []).filter((entry) => entry !== id);
};

const viewsSlice = createSlice({
  name: "views",
  initialState,
  reducers: {
    viewSaved: (state, { payload: view }) => {
      state.saved[view.id] = view;
      const order = state.order[view.page] ?? [];
      if (!order.includes(view.id)) state.order[view.page] = [...order, view.id];
    },
    viewRemoved: (state, { payload: { id, page } }) => {
      delete state.saved[id];
      delete state.drafts[id];
      removeFromOrder(state, page, id);
    },
    viewsReordered: (state, { payload: { page, ids } }) => {
      state.order[page] = ids;
    },
    draftChanged: (state, { payload: { id, patch } }) => {
      state.drafts[id] = { ...state.drafts[id], ...patch };
    },
    draftCleared: (state, { payload: id }) => {
      delete state.drafts[id];
    },
    viewActivated: (state, { payload: { page, id } }) => {
      state.active[page] = id;
    },
  },
  extraReducers: (builder) =>
    builder.addCase(userPrefsLoaded, (state, { payload }) => (payload.views ? { ...initialState, ...payload.views } : state)),
});

export const { viewSaved, viewRemoved, viewsReordered, draftChanged, draftCleared, viewActivated } = viewsSlice.actions;

const selectViewsState = (state) => state.views;

export const selectViewDrafts = (state) => selectViewsState(state).drafts;

export const selectActiveViews = (state) => selectViewsState(state).active;

const builtInViews = listPages.flatMap((list) => list.views.map((view) => ({ ...view, page: list.page, builtIn: true })));

const orderViews = (views, order) => {
  const position = (view) => {
    const index = (order[view.page] ?? []).indexOf(view.id);
    return index === -1 ? Number.MAX_SAFE_INTEGER : index;
  };
  return views.map((view, index) => ({ view, index })).sort((a, b) => position(a.view) - position(b.view) || a.index - b.index).map(({ view }) => view);
};

export const selectViews = createSelector([selectViewsState], ({ saved, order }) => {
  const merged = builtInViews.map((view) => (saved[view.id] ? { ...saved[view.id], builtIn: true } : view));
  const custom = Object.values(saved).filter((view) => !builtInViews.some((builtIn) => builtIn.id === view.id));
  return orderViews([...merged, ...custom], order);
});

export default viewsSlice.reducer;
