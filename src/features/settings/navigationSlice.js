import { createSelector, createSlice } from "@reduxjs/toolkit";
import {
  FIXED_PAGE_IDS,
  PHONE_SLOT_COUNT,
  RAIL_CAPACITY,
  STORE_DEFAULT_NAVIGATION,
  STORE_DEFAULT_PHONE_SLOTS,
  TILL_PAGE_ID,
  VIEW_SEARCH_PARAM,
  findPage,
  navigation,
} from "../../app/navigation";
import { userPrefsLoaded } from "../../store/remoteActions";
import { rolesAllow, selectGrantedRoles } from "../stores/storesSlice";
import { selectViews } from "../views/viewsSlice";

const initialState = { items: null, phoneSlots: null };

export const navigationKey = ({ kind, id }) => `${kind}:${id}`;

const materialize = (state) => {
  state.items ??= STORE_DEFAULT_NAVIGATION.map((item) => ({ ...item }));
  return state.items;
};

const indexOfKey = (items, key) => items.findIndex((item) => navigationKey(item) === key);

const navigationSlice = createSlice({
  name: "navigation",
  initialState,
  reducers: {
    navigationPinAdded: (state, { payload: { kind, id } }) => {
      const items = materialize(state);
      const existing = items.find((item) => item.kind === kind && item.id === id);
      if (existing) delete existing.hidden;
      else items.push({ kind, id });
    },
    navigationItemMoved: (state, { payload: { key, beforeKey } }) => {
      const items = materialize(state);
      const from = indexOfKey(items, key);
      if (from === -1 || key === beforeKey) return;
      const [item] = items.splice(from, 1);
      const to = beforeKey ? indexOfKey(items, beforeKey) : -1;
      items.splice(to === -1 ? items.length : to, 0, item);
    },
    navigationItemStepped: (state, { payload: { key, step } }) => {
      const items = materialize(state);
      const from = indexOfKey(items, key);
      const to = from + step;
      if (from === -1 || to < 0 || to >= items.length) return;
      [items[from], items[to]] = [items[to], items[from]];
    },
    navigationItemToggled: (state, { payload: key }) => {
      const item = materialize(state).find((entry) => navigationKey(entry) === key);
      if (!item || (item.kind === "page" && FIXED_PAGE_IDS.includes(item.id))) return;
      if (item.hidden) delete item.hidden;
      else item.hidden = true;
    },
    navigationPinRemoved: (state, { payload: key }) => {
      state.items = materialize(state).filter((item) => navigationKey(item) !== key);
      if (state.phoneSlots) state.phoneSlots = state.phoneSlots.map((slot) => (slot === key ? null : slot));
    },
    phoneSlotChanged: (state, { payload: { slot, key } }) => {
      state.phoneSlots ??= [...STORE_DEFAULT_PHONE_SLOTS];
      state.phoneSlots[slot] = key || null;
    },
    navigationRestored: (_, { payload }) => payload,
    navigationReset: () => initialState,
  },
  extraReducers: (builder) =>
    builder.addCase(userPrefsLoaded, (_, { payload }) => ({ ...initialState, ...payload.preferences?.navigation })),
});

export const {
  navigationPinAdded,
  navigationItemMoved,
  navigationItemStepped,
  navigationItemToggled,
  navigationPinRemoved,
  phoneSlotChanged,
  navigationRestored,
  navigationReset,
} = navigationSlice.actions;

export const selectNavigationState = (state) => state.preferences.navigation;

const selectStoredItems = (state) => selectNavigationState(state).items ?? STORE_DEFAULT_NAVIGATION;

const selectStoredPhoneSlots = (state) => selectNavigationState(state).phoneSlots ?? STORE_DEFAULT_PHONE_SLOTS;

const pageEntry = (page) => ({
  key: navigationKey({ kind: "page", id: page.id }),
  kind: "page",
  id: page.id,
  page,
  label: page.label,
  sub: "Page",
  to: page.path,
  icon: { nav: page.icon },
  fixed: FIXED_PAGE_IDS.includes(page.id),
});

const viewEntry = (view, page) => ({
  key: navigationKey({ kind: "view", id: view.id }),
  kind: "view",
  id: view.id,
  page,
  label: view.name,
  sub: `${page.label} view`,
  to: `${page.path}?${VIEW_SEARCH_PARAM}=${encodeURIComponent(view.id)}`,
  icon: view.icon ? { hero: view.icon } : { nav: page.icon },
  fixed: false,
});

const resolveEntry = (item, views) => {
  if (item.kind === "page") {
    const page = findPage(item.id);
    return page && pageEntry(page);
  }
  const view = views.find((candidate) => candidate.id === item.id);
  const page = view && findPage(view.page);
  return page && viewEntry(view, page);
};

const pageAllowed = (page, roles) => rolesAllow(roles, page.capability);

export const selectNavigationEntries = createSelector([selectStoredItems, selectViews, selectGrantedRoles], (items, views, roles) =>
  items.map((item) => {
    const entry = resolveEntry(item, views);
    return entry && pageAllowed(entry.page, roles) && { ...entry, hidden: Boolean(item.hidden) };
  }).filter(Boolean)
);

const shortcutFor = (index) => (index < 9 ? `Alt ${index + 1}` : null);

export const selectVisibleEntries = createSelector([selectNavigationEntries], (entries) =>
  entries.filter((entry) => !entry.hidden).map((entry, index) => ({ ...entry, shortcut: shortcutFor(index) }))
);

export const selectRailEntries = createSelector([selectVisibleEntries], (entries) => entries.slice(0, RAIL_CAPACITY));

export const selectOverflowEntries = createSelector([selectVisibleEntries], (entries) => entries.slice(RAIL_CAPACITY));

export const selectMoreShortcut = createSelector([selectRailEntries], (entries) => shortcutFor(entries.length));

export const selectPinnableEntries = createSelector([selectNavigationEntries, selectViews, selectGrantedRoles], (entries, views, roles) => {
  const taken = new Set(entries.map((entry) => entry.key));
  const pages = navigation.map(pageEntry);
  const viewEntries = views.map((view) => findPage(view.page) && viewEntry(view, findPage(view.page))).filter(Boolean);
  return [...pages, ...viewEntries].filter((entry) => !taken.has(entry.key) && pageAllowed(entry.page, roles));
});

export const selectLauncherEntries = createSelector(
  [selectNavigationEntries, selectOverflowEntries, selectPinnableEntries],
  (entries, overflow, pinnable) => [...overflow, ...entries.filter((entry) => entry.hidden), ...pinnable]
);

export const selectPhoneSlotEntries = createSelector([selectStoredPhoneSlots, selectNavigationEntries], (slots, entries) =>
  Array.from({ length: PHONE_SLOT_COUNT }, (_, index) => entries.find((entry) => entry.key === slots[index]) ?? null)
);

export const selectPhoneSlotChoices = createSelector([selectNavigationEntries], (entries) =>
  entries.filter((entry) => !(entry.kind === "page" && FIXED_PAGE_IDS.includes(entry.id)))
);

export const isEntryActive = (entry, { pathname, search }, entries) => {
  const onPage = entry.page.path === "/" ? pathname === "/" : pathname === entry.page.path || pathname.startsWith(`${entry.page.path}/`);
  if (!onPage) return false;
  const viewId = new URLSearchParams(search).get(VIEW_SEARCH_PARAM);
  if (entry.kind === "view") return viewId === entry.id;
  return !entries.some((other) => other.kind === "view" && other.id === viewId && other.page.id === entry.page.id);
};

export const TILL_PATH = findPage(TILL_PAGE_ID).path;

export default navigationSlice.reducer;
