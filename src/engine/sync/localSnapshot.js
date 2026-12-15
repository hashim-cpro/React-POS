import jsonStore from "../storage/jsonStore";

const SNAPSHOT_KEY = "orderup-local";

export default function localSnapshot(storage, collectionKeys) {
  const store = jsonStore(storage, SNAPSHOT_KEY);
  const saved = store.read();

  return {
    ownerId: saved?.ownerId ?? null,
    pending: Array.isArray(saved?.pending) ? saved.pending : [],
    state: saved?.state,
    save: ({ ownerId, state, pending }) =>
      store.write({ ownerId, pending, state: Object.fromEntries(collectionKeys.map((key) => [key, state[key]])) }),
    clear: store.clear,
  };
}
