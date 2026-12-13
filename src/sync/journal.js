import { SyncStorageError } from "./errors";

const PREFIX = "orderup-sync:v1:";
const STATUSES = ["queued", "failed"];

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const isOp = (value) => value && typeof value.id === "string" && typeof value.kind === "string" && STATUSES.includes(value.status);

const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

const persisted = ({ id, seq, kind, table, rowId, record, changes, doc, action, input, effects, label, at, attempts, retryAt, status, failure, bulk }) => ({
  id,
  seq,
  kind,
  table,
  rowId,
  record,
  changes,
  doc,
  action,
  input,
  effects,
  label,
  at,
  attempts,
  retryAt,
  status: status === "inflight" ? "queued" : status,
  failure,
  bulk,
});

export const createJournal = ({ storage, scope }) => {
  const prefix = `${PREFIX}${scope}:`;
  const keyOf = (id) => `${prefix}${id}`;

  const load = () => {
    const ops = [];
    const unreadable = [];
    storage.keys().forEach((key) => {
      if (!key.startsWith(prefix)) return;
      const op = parse(storage.getItem(key));
      if (isOp(op)) ops.push(op);
      else unreadable.push(key);
    });
    return { ops: ops.sort(byId), unreadable };
  };

  const save = (op) => {
    try {
      storage.setItem(keyOf(op.id), JSON.stringify(persisted(op)));
    } catch (error) {
      throw new SyncStorageError(error);
    }
  };

  const remove = (op) => storage.removeItem(keyOf(op.id));

  const owns = (key) => key === null || key.startsWith(prefix);

  return { load, save, remove, owns };
};

export const createMemoryStorage = () => {
  const items = new Map();
  const listeners = new Set();
  const notify = (key) => listeners.forEach((listener) => listener(key));
  return {
    getItem: (key) => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => {
      items.set(key, String(value));
    },
    removeItem: (key) => {
      items.delete(key);
    },
    keys: () => [...items.keys()],
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    simulateExternalChange: notify,
  };
};

export const createLocalStorage = (target = globalThis.localStorage, events = globalThis) => ({
  getItem: (key) => target.getItem(key),
  setItem: (key, value) => target.setItem(key, value),
  removeItem: (key) => target.removeItem(key),
  keys: () => Array.from({ length: target.length }, (_, index) => target.key(index)).filter(Boolean),
  subscribe: (listener) => {
    const onStorage = (event) => listener(event.key);
    events.addEventListener?.("storage", onStorage);
    return () => events.removeEventListener?.("storage", onStorage);
  },
});
