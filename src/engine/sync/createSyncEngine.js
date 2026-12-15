import createOutbox from "./outbox";
import createFlush from "./createFlush";
import createLoadUserData from "./createLoadUserData";
import localSnapshot from "./localSnapshot";
import retryDelay from "./retryDelay";
import { syncReset, syncRetryRequested } from "./syncSlice";

export const SYNC_DELAY = 2000;

export default function createSyncEngine({
  collections,
  read,
  write,
  storage,
  report,
  events,
  isOnline = () => true,
  now = () => new Date().toISOString(),
  random = Math.random,
  timers = globalThis,
}) {
  const collectionKeys = Object.keys(collections);
  const snapshot = localSnapshot(storage, collectionKeys);
  const context = { ownerId: snapshot.ownerId, outbox: createOutbox(snapshot.pending), blocked: new Set() };
  let store;
  let timer;
  let inFlight = null;
  let flushAgain = false;
  let attempt = 0;

  const save = (state) => {
    context.ownerId = state.auth.user?.id ?? context.ownerId;
    try {
      snapshot.save({ ownerId: context.ownerId, state, pending: context.outbox.list() });
    } catch (error) {
      report(error, { area: "sync", context: { step: "save on device" } });
    }
  };

  const loadUserData = createLoadUserData({ collections, read, report, context });
  const runFlush = createFlush({ collections, write, report, now, isOnline, context, onSaved: save });

  const schedule = (delay) => {
    timers.clearTimeout(timer);
    timer = timers.setTimeout(flush, delay);
  };

  const flush = () => {
    if (!store) return Promise.resolve();
    if (inFlight) {
      flushAgain = true;
      return inFlight;
    }
    inFlight = runFlush(store)
      .then(({ retry }) => {
        attempt = retry ? attempt + 1 : 0;
        if (retry) schedule(retryDelay(attempt - 1, random));
      })
      .finally(() => {
        inFlight = null;
        if (flushAgain) {
          flushAgain = false;
          schedule(0);
        }
      });
    return inFlight;
  };

  const retry = () => {
    attempt = 0;
    const { auth } = store.getState();
    if (context.blocked.size && auth.user) store.dispatch(loadUserData(auth.user.id)).then(() => schedule(0));
    else schedule(0);
  };

  const middleware = (api) => {
    store = api;
    events?.addEventListener("online", () => schedule(0));
    return (next) => (action) => {
      if (syncRetryRequested.match(action)) {
        const result = next(action);
        retry();
        return result;
      }
      const previous = api.getState();
      const result = next(action);
      const state = api.getState();
      const changedKeys = collectionKeys.filter((key) => previous[key] !== state[key]);
      const becameReady = !previous.auth.dataLoaded && state.auth.dataLoaded;
      if (!changedKeys.length && !becameReady) return result;

      const tracked = state.auth.user && state.auth.dataLoaded && action.type !== loadUserData.fulfilled.type;
      if (tracked) context.outbox.add(changedKeys);
      if (changedKeys.length) save(state);
      if (context.outbox.size()) schedule(becameReady ? 0 : SYNC_DELAY);
      return result;
    };
  };

  const flushNow = async () => {
    timers.clearTimeout(timer);
    await flush();
    if (inFlight) await inFlight;
    return context.outbox.size() === 0;
  };

  const clearLocalData = () => {
    timers.clearTimeout(timer);
    context.outbox.clear();
    context.blocked.clear();
    context.ownerId = null;
    snapshot.clear();
    store?.dispatch(syncReset());
  };

  return {
    middleware,
    loadUserData,
    flushNow,
    clearLocalData,
    restoreLocalState: () => snapshot.state,
    pendingCount: () => context.outbox.size(),
  };
}
