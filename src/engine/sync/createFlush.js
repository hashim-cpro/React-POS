import classifyError, { describeError } from "../errors/classifyError";
import { syncFailed, syncStarted, syncSucceeded } from "./syncSlice";

export default function createFlush({ collections, write, report, now, isOnline, context, onSaved }) {
  const sendable = (key) => Boolean(collections[key]) && !context.blocked.has(key);

  return async function flush(store) {
    const state = store.getState();
    const userId = state.auth.user?.id;
    if (!userId || !state.auth.dataLoaded || !isOnline()) return { retry: false };

    const keys = context.outbox.take(sendable);
    if (!keys.length) return { retry: false };

    store.dispatch(syncStarted());
    const results = await Promise.allSettled(keys.map((key) => write(collections[key], userId, state[key])));
    if (store.getState().auth.user?.id !== userId) return { retry: false };

    const failures = keys
      .map((key, index) => [key, results[index]])
      .filter(([, result]) => result.status === "rejected")
      .map(([key, result]) => [key, classifyError(result.reason)]);
    const failedKeys = failures.map(([key]) => key);
    const sentKeys = keys.filter((key) => !failedKeys.includes(key));

    context.outbox.add(failedKeys);
    onSaved(store.getState());
    if (sentKeys.length) store.dispatch(syncSucceeded({ keys: sentKeys, at: now() }));
    if (!failures.length) return { retry: false };

    failures.forEach(([key, error]) => report(error, { area: "sync", context: { collection: key, step: "save" } }));
    store.dispatch(syncFailed({ errors: Object.fromEntries(failures.map(([key, error]) => [key, describeError(error)])) }));
    return { retry: failures.every(([, error]) => error.retryable) };
  };
}
