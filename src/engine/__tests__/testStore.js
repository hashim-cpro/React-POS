import { configureStore, createSlice } from "@reduxjs/toolkit";
import memoryStorage from "../storage/memoryStorage";
import createSyncEngine from "../sync/createSyncEngine";
import syncReducer from "../sync/syncSlice";

export const auth = createSlice({
  name: "auth",
  initialState: { user: null, dataLoaded: false },
  reducers: {
    signedIn: (state, { payload }) => {
      state.user = { id: payload };
      state.dataLoaded = true;
    },
    userRestored: (state, { payload }) => {
      state.user = { id: payload };
    },
    signedOut: (state) => {
      state.user = null;
      state.dataLoaded = false;
    },
  },
  extraReducers: (builder) =>
    builder.addMatcher(
      (action) => action.type === "userData/load/fulfilled",
      (state) => {
        state.dataLoaded = true;
      }
    ),
});

export const itemAdded = (collection, item) => ({ type: `${collection}/added`, payload: item });

const recordsReducer = (name, loadUserData) => (state = { items: [] }, action) => {
  if (action.type === `${name}/added`) return { items: [...state.items, action.payload] };
  if (action.type === loadUserData.fulfilled.type) return action.payload[name] ?? { items: [] };
  return state;
};

const eventTarget = () => {
  const listeners = {};
  return {
    addEventListener: (type, listener) => (listeners[type] = [...(listeners[type] ?? []), listener]),
    emit: (type) => (listeners[type] ?? []).forEach((listener) => listener()),
  };
};

export function createTestSetup({ storage = memoryStorage(), server = {}, online = { value: true }, write, read } = {}) {
  const writes = [];
  const reports = [];
  const events = eventTarget();
  const engine = createSyncEngine({
    collections: { inventory: "inventory-collection", sales: "sales-collection" },
    read: read ?? (async (collectionId) => server[collectionId]),
    write:
      write ??
      (async (collectionId, userId, data) => {
        writes.push({ collectionId, userId, data });
        server[collectionId] = data;
      }),
    storage,
    report: (error, options) => reports.push({ error, ...options }),
    events,
    isOnline: () => online.value,
    random: () => 0,
  });
  const store = configureStore({
    reducer: {
      auth: auth.reducer,
      inventory: recordsReducer("inventory", engine.loadUserData),
      sales: recordsReducer("sales", engine.loadUserData),
      sync: syncReducer,
    },
    preloadedState: engine.restoreLocalState(),
    middleware: (getDefault) => getDefault().concat(engine.middleware),
  });
  return { engine, store, storage, server, writes, reports, events, online };
}

export const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

export const httpError = (code, message = `HTTP ${code}`) => Object.assign(new Error(message), { code });
