import { writeUserDocument } from "../services/userDocuments";
import { syncFailed, syncRetryRequested, syncStarted, syncSucceeded } from "./syncSlice";
import { loadUserData, persistedCollections } from "./userData";

const SESSION_KEY = "orderup-state";
const SYNC_DELAY = 2000;
const persistedKeys = Object.keys(persistedCollections);
const pendingKeys = new Set();
let syncTimer;

export const restoreSessionState = () => {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY)) ?? undefined;
  } catch {
    return undefined;
  }
};

export const clearSessionState = () => sessionStorage.removeItem(SESSION_KEY);

const saveSessionState = (state) =>
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify(Object.fromEntries(persistedKeys.map((key) => [key, state[key]])))
  );

const flush = async (store) => {
  const { auth, ...state } = store.getState();
  const keys = [...pendingKeys].filter((key) => persistedCollections[key]);
  pendingKeys.clear();
  store.dispatch(syncStarted());
  const results = await Promise.allSettled(
    keys.map((key) => writeUserDocument(persistedCollections[key], auth.user.id, state[key]))
  );
  const failedKeys = keys.filter((_, index) => results[index].status === "rejected");
  failedKeys.forEach((key) => pendingKeys.add(key));
  store.dispatch(failedKeys.length ? syncFailed() : syncSucceeded());
};

const scheduleFlush = (store, delay) => {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => flush(store), delay);
};

export const persistence = (store) => (next) => (action) => {
  if (syncRetryRequested.match(action)) {
    scheduleFlush(store, 0);
    return next(action);
  }

  const previous = store.getState();
  const result = next(action);
  const state = store.getState();

  const changedKeys = persistedKeys.filter((key) => previous[key] !== state[key]);
  const becameReady = !previous.auth.dataLoaded && state.auth.dataLoaded;
  if (!changedKeys.length && !becameReady) return result;

  saveSessionState(state);

  const canSync = state.auth.user && state.auth.dataLoaded;
  if (!canSync || action.type === loadUserData.fulfilled.type) return result;

  (becameReady ? persistedKeys : changedKeys).forEach((key) => pendingKeys.add(key));
  scheduleFlush(store, SYNC_DELAY);
  return result;
};
