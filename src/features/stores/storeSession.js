import { listStoreRows, subscribeToTables } from "../../services/rows";
import { startOutbox, stopOutbox } from "../../store/outbox";
import { rowDropped, rowReceived, storeConfigLoaded, storeDataLoaded } from "../../store/remoteActions";
import { fromRow } from "../../store/rowCodec";
import { isOwnConfigEcho, parseConfig } from "../../store/storeConfigSync";
import { findTableRecord, syncedTableIds } from "../../store/syncedTables";
import { stockAdjusted } from "../inventory/inventorySlice";
import { withReservations } from "../sales/stockReservations";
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
const LIVE_TABLES = [...syncedTableIds, ...TEAM_TABLE_IDS, "store_config", "stores"];

let unsubscribe = () => {};

const newestFirst = (records) => [...records].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

const loadTables = async (storeId) => {
  const tableIds = [...syncedTableIds, ...TEAM_TABLE_IDS, "store_config"];
  const rows = await Promise.all(tableIds.map((tableId) => listStoreRows(tableId, storeId)));
  return Object.fromEntries(tableIds.map((tableId, index) => [tableId, rows[index]]));
};

const decodeTables = (rows) => {
  const records = Object.fromEntries(syncedTableIds.map((tableId) => [tableId, newestFirst(rows[tableId].map((row) => fromRow(tableId, row)))]));
  return { ...records, products: records.products.map((product) => withReservations(product, [], records.drafts)) };
};

const adjustHeldStock = (dispatch, entry, sign) =>
  (entry.items ?? []).forEach((item) => dispatch(stockAdjusted({ id: item.id, delta: sign * item.quantity })));

const applyRecordChange = (dispatch, getState, { tableId, row, deleted }) => {
  const state = getState();
  const existing = findTableRecord(state, tableId, row.$id);
  if (deleted) {
    if (tableId === "drafts" && existing) adjustHeldStock(dispatch, existing, 1);
    dispatch(rowDropped({ tableId, id: row.$id }));
    return;
  }
  const record = fromRow(tableId, row);
  if (tableId === "drafts" && !existing) adjustHeldStock(dispatch, record, -1);
  const received = tableId === "products" ? withReservations(record, state.cart.items, state.sales.held ?? []) : record;
  dispatch(rowReceived({ tableId, record: received }));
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
  if (row.storeId !== storeId) return;
  if (tableId === "store_config") {
    if (!deleted && !isOwnConfigEcho(row)) dispatch(storeConfigLoaded(parseConfig([row])));
    return;
  }
  if (TEAM_TABLE_IDS.includes(tableId)) applyTeamChange(dispatch, getState, change);
  else applyRecordChange(dispatch, getState, change);
};

export const openStore = (storeId) => async (dispatch, getState) => {
  unsubscribe();
  stopOutbox();
  const userId = getState().auth.user.id;
  dispatch(storeOpening(storeId));
  try {
    const [roles, rows] = await Promise.all([fetchRoles(storeId, userId), loadTables(storeId)]);
    localStorage.setItem(LAST_STORE_KEY, storeId);
    dispatch(storeDataLoaded(decodeTables(rows)));
    dispatch(storeConfigLoaded(parseConfig(rows.store_config)));
    dispatch(storeOpened({ id: storeId, roles, members: rows.members, presets: rows.role_presets, devices: rows.devices }));
    startOutbox({ storeId, key: `${userId}-${storeId}`, dispatch });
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
