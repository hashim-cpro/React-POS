import { listStoreRows, subscribeToTables } from "../../services/rows";
import { storeSwitched } from "../../store/remoteActions";
import { startStoreSync, stopStoreSync } from "../../store/syncBridge";
import { fetchRoles, listMyStores } from "./storesApi";
import {
  rolesChanged,
  storeFailed,
  storeOpened,
  storeOpening,
  storeRowReceived,
  storesListed,
  storesLoading,
  TEAM_TABLE_IDS,
  teamRowDropped,
  teamRowReceived,
} from "./storesSlice";

const LAST_STORE_KEY = "orderup-store";
const LIVE_TABLES = [...TEAM_TABLE_IDS, "stores"];

let unsubscribe = () => {};

const loadTeamTables = async (storeId) => {
  const rows = await Promise.all(TEAM_TABLE_IDS.map((tableId) => listStoreRows(tableId, storeId)));
  return Object.fromEntries(TEAM_TABLE_IDS.map((tableId, index) => [tableId, rows[index]]));
};

const applyTeamChange = (dispatch, getState, { tableId, row, deleted }) => {
  if (deleted) dispatch(teamRowDropped({ tableId, id: row.$id }));
  else dispatch(teamRowReceived({ tableId, row }));
  const { auth, stores } = getState();
  if (tableId === "members" && row.userId === auth.user?.id) fetchRoles(stores.currentId, auth.user.id).then((roles) => dispatch(rolesChanged(roles)));
};

const applyRemoteChange = (change) => (dispatch, getState) => {
  const { tableId, row, deleted } = change;
  const storeId = getState().stores.currentId;
  if (tableId === "stores") {
    if (row.$id === storeId && !deleted) dispatch(storeRowReceived(row));
    return;
  }
  if (row.storeId === storeId) applyTeamChange(dispatch, getState, change);
};

export const openStore = (storeId) => async (dispatch, getState) => {
  unsubscribe();
  stopStoreSync();
  const userId = getState().auth.user.id;
  dispatch(storeOpening(storeId));
  dispatch(storeSwitched());
  try {
    const [roles, team] = await Promise.all([fetchRoles(storeId, userId), loadTeamTables(storeId)]);
    localStorage.setItem(LAST_STORE_KEY, storeId);
    await startStoreSync({ userId, storeId });
    dispatch(storeOpened({ id: storeId, roles, members: team.members, presets: team.role_presets, devices: team.devices }));
    unsubscribe = subscribeToTables(LIVE_TABLES, (change) => dispatch(applyRemoteChange(change)));
  } catch (error) {
    console.error("Could not open the store", error);
    dispatch(storeFailed());
  }
};

export const loadStores = (preferredId) => async (dispatch) => {
  dispatch(storesLoading());
  try {
    const stores = await listMyStores();
    dispatch(storesListed(stores));
    const wanted = preferredId ?? localStorage.getItem(LAST_STORE_KEY);
    const store = stores.find((entry) => entry.id === wanted) ?? stores[0];
    if (store) await dispatch(openStore(store.id));
  } catch (error) {
    console.error("Could not list stores", error);
    dispatch(storeFailed());
  }
};
