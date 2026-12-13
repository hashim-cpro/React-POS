import { createSelector, createSlice } from "@reduxjs/toolkit";

const NONE = [];
const TEAM_TABLES = { members: "members", role_presets: "presets", devices: "devices" };

const initialState = { list: [], currentId: null, roles: [], members: [], presets: [], devices: [], status: "idle" };

const toStore = (row) => ({ id: row.$id, name: row.name, code: row.code, currency: row.currency, nextSaleNumber: row.nextSaleNumber });

const storesSlice = createSlice({
  name: "stores",
  initialState,
  reducers: {
    storesLoading: (state) => {
      state.status = "loading";
    },
    storesListed: (state, { payload }) => {
      state.list = payload;
      state.status = payload.length ? state.status : "ready";
    },
    storeOpening: (state, { payload: id }) => {
      state.currentId = null;
      state.status = "loading";
      state.pendingId = id;
    },
    storeOpened: (state, { payload: { id, roles, members, presets, devices } }) => {
      Object.assign(state, { currentId: id, roles, members, presets, devices, status: "ready", pendingId: null });
    },
    storeFailed: (state) => {
      state.status = "failed";
    },
    rolesChanged: (state, { payload }) => {
      state.roles = payload;
    },
    storeRowReceived: (state, { payload: row }) => {
      const store = toStore(row);
      const index = state.list.findIndex((entry) => entry.id === store.id);
      if (index === -1) state.list.push(store);
      else state.list[index] = { ...state.list[index], ...store };
    },
    teamRowReceived: (state, { payload: { tableId, row } }) => {
      const records = state[TEAM_TABLES[tableId]];
      const index = records.findIndex((entry) => entry.$id === row.$id);
      if (index === -1) records.push(row);
      else records[index] = row;
    },
    teamRowDropped: (state, { payload: { tableId, id } }) => {
      state[TEAM_TABLES[tableId]] = state[TEAM_TABLES[tableId]].filter((entry) => entry.$id !== id);
    },
  },
});

export const { storesLoading, storesListed, storeOpening, storeOpened, storeFailed, rolesChanged, storeRowReceived, teamRowReceived, teamRowDropped } = storesSlice.actions;

export const TEAM_TABLE_IDS = Object.keys(TEAM_TABLES);

export { toStore };

export const selectStores = (state) => state.stores.list;
export const selectCurrentStoreId = (state) => state.stores.currentId;
export const selectStoresStatus = (state) => state.stores.status;
export const selectCurrentStore = createSelector([selectStores, selectCurrentStoreId], (stores, id) => stores.find((store) => store.id === id) ?? null);
export const selectRoles = (state) => state.stores.roles;
export const selectMembers = (state) => state.stores.members ?? NONE;
export const selectPresets = createSelector([(state) => state.stores.presets], (presets) => [...presets].sort((a, b) => a.rank - b.rank));
export const selectDevices = (state) => state.stores.devices ?? NONE;
export const selectStoreLoading = (state) => state.stores.status === "loading";
export const selectStoreResolving = (state) => !state.auth.checked || (Boolean(state.auth.user) && ["idle", "loading"].includes(state.stores.status));

export const selectGrantedRoles = (state) => (state.auth.user && state.stores.currentId ? state.stores.roles : null);

export const rolesAllow = (roles, capability) => !roles || !capability || roles.includes(capability);

export const selectCan = (state, capability) => rolesAllow(selectGrantedRoles(state), capability);

export default storesSlice.reducer;
